---
title: Items
icon: lucide/sword
---

# Items

## How Bedrock shows a custom item

Bedrock has no Java-style item models. With Geyser, a custom item is:

- a **Bedrock item** that stands in for a **vanilla Java item** (for example `minecraft:paper`), chosen when
  the Java item matches some conditions (its `custom_model_data`, its damage, whether it is being used...);
- an **attachable**: the 3D model shown in the hand, with its textures and animations;
- an **icon** for the inventory (see [Inventory icons](icons.md)).

The conditions and the vanilla item are in the Geyser item mapping (`items_mapping.json`, format 2). The
models, textures and icons are in the Bedrock pack.

## Which items are found

Portal reads both generations of Java custom items:

1.21.4 and later: item definitions
:   Files `assets/<namespace>/items/<path>.json`. The item id is `<namespace>:<path>`. A definition is a tree
    (conditions, selects, range dispatches) that ends in models; Portal walks it and turns each reachable model
    into a variant with the conditions Geyser understands.

Before 1.21.4: `custom_model_data` overrides
:   `overrides` in `assets/minecraft/models/item/<vanilla item>.json`. Each `custom_model_data` number becomes
    one Geyser item. A pack may have both: if `assets/minecraft/items/<item>.json` exists, the overrides of
    that item are ignored, as in the game.

`pack.mcmeta` overlays are applied first. The Minecraft version, and the format the overlays are read for,
come from the `pack_format` in `pack.mcmeta` (the last release that used it); `--version` chooses another
one. The server's own version does not matter.

## Choosing the vanilla item

- Overrides already belong to a vanilla item (the model file they are in).
- Definitions in the `minecraft` namespace for a vanilla item (`assets/minecraft/items/diamond_sword.json`)
  use that item.
- Any other definition (`assets/example/items/ruby.json`) has no vanilla item. It uses its entry in the
  [content config](../config.md), else `--vanilla-item`, else `convert.vanilla-item`, else `paper`.

An entry in the content config wins over all of these, so it can also move a vanilla item's custom models
onto another item. The full order is in [Choosing the vanilla item](../config.md#choosing-the-vanilla-item).

Pick the vanilla item the server really gives players for that custom item (check your item plugin's
configuration): Geyser can only swap in the custom item when the player holds that vanilla item.

## What converts

- 3D models (elements, rotations including the 1.21.11 `x`/`y`/`z` angles and `rescale`) and flat sprites
  (with all their layers).
- Animated textures (`.mcmeta`), including per-frame durations.
- Hand and head positions from the model's `display` settings.
- Using states: the "using" model of an item (eating, drawing a bow, blocking with a shield) and the stages
  of `use_duration` (a bow's pull). Crossbows also get their arrow and rocket charged models.
- Player animations: custom bows, crossbows and shields move the player's arms like the vanilla ones
  (drawing, charging, blocking). See
  [`convert.player-animations`](../../plugin/configuration.md#convert).
- Conditions Geyser can test:

    | Kind | Properties |
    |---|---|
    | `condition` | `custom_model_data`, `broken`, `damaged`, `has_component`, `fishing_rod/cast` |
    | `select` | `custom_model_data`, `charge_type`, `trim_material`, `context_dimension` |
    | `range_dispatch` | `custom_model_data`, `bundle/fullness`, `damage`, `count` |

    `using_item` and `use_duration` become the using states above. Branches that need anything else are
    dropped with a warning; the rest of the item still converts.

A select with several values in one case becomes one variant per value, because Geyser's match tests a
single value.

### Differences from Java to know about

- **`custom_model_data` is matched exactly.** Java picks the last override whose number is reached
  (`>=`), so a pack that lists only 1, 10 and 20 shows the "10" model for 15. Geyser matches the number
  exactly, so 15 has no custom item on Bedrock. Packs that list every number they use are not affected.
- Overrides with only a `damage` condition cannot be a Geyser legacy item and are skipped.
- An item variant is converted whole or not at all: if its model fails, it is not mapped.

## Namespaces left out

Server packs often contain items nobody holds. ModelEngine puts every bone of its entity models in the
`modelengine` namespace, and ItemsAdder registers each bone twice: as a definition under
`assets/modelengine/items/` and as a `custom_model_data` of `leather_horse_armor`. Its internal player-model
parts sit in `_iainternal` in the same way.

`items.exclude` of a [content config](../config.md) removes a namespace in both places: the definitions with
that namespace, and the variants of other items whose model is in it. Those items then neither become items
of the Bedrock pack nor stay in the Geyser mapping.

Nothing is excluded unless a content config says so.
