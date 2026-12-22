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

## Composite and special models

Portal stacks flat `composite` layers in their declared order and combines boxes into one model.
Mixed models use thin double-sided panels for sprites. The first drawable part supplies the display
transforms. A composite with more than 1,024 variants is skipped with a warning.

For `special`, a drawable base model takes priority. Otherwise Portal approximates shields, tridents,
chests, shulker boxes, conduits, decorated pots and heads with static geometry. Player heads use Steve's skin.
Other renderers can fall back to a layer or particle sprite. Live data such as a player's skin and
shield patterns is unavailable.

A `bundle/selected_item` layer depends on the current selection in the Java inventory. Portal leaves
that layer out and keeps the other parts of the composite. A standard bundle uses its closed GUI icon.

## Choosing the vanilla item

- Overrides already belong to a vanilla item (the model file they are in).
- Definitions in the `minecraft` namespace for a vanilla item (`assets/minecraft/items/diamond_sword.json`)
  use that item.
- Any other definition (`assets/example/items/ruby.json`) has no vanilla item. It uses `base_item` of its
  [content config](../config.md) entry, else `items.base_item`, else `paper`.

A `base_item` entry wins over all of these, so it can also move a vanilla item's custom models onto
another item. The full order is in [Choosing the vanilla item](../config.md#choosing-the-vanilla-item).

Pick the vanilla item the server really gives players for that custom item (check your item plugin's
configuration): Geyser can only swap in the custom item when the player holds that vanilla item.

## What converts

- 3D models (elements, rotations including the 1.21.11 `x`/`y`/`z` angles and `rescale`) and flat sprites
  (with all their layers). Portal centres each flat sprite and scales it to 16 × 16 model units, so a
  64 × 64 texture gives the item more detail without making it larger.
- Animated textures (`.mcmeta`), including per-frame durations.
- Hand and head positions from the model's `display` settings.
- Explicit `minecraft:empty` item models use a transparent icon and keep their mapped inventory slots.
  Nexo's stock Java menu draws its navigation buttons on the background. Configure the corresponding
  [chest background](../fonts.md#chest-backgrounds) to show those buttons.
- Using states include `use_duration` stages for bows, `crossbow/pull` stages for crossbows, and the
  arrow and rocket models for loaded crossbows. The [Geyser extension](../../plugin/installation.md#geyser-extension)
  adjusts main-hand crossbow animations to Quick Charge. Portal also reads Nexo packs that give
  the first draw model a threshold of zero.
- Custom items mapped to `minecraft:trident` raise in the main hand and shake at full charge in first
  person. With player animations enabled, the third-person player raises the throwing arm.
  Portal uses the pack's `using_item` model or legacy `throwing` override when present.
  With the [ItemsAdder provider](../../plugin/usage.md#providers), Portal recognizes generated `namespace:ia_auto/<item>`
  definitions and uses the pack's `display_context` GUI model for the inventory icon. The flying and embedded trident both use the normal
  model's `head` transform. The Nexo provider reads the projectile model and `display_transform`.
  For both providers, use [Portal-Geyser with the matching pack](../../plugin/displays.md).
- Custom items mapped to a vanilla spear (`wooden_spear` through `netherite_spear`) or carrying a
  `minecraft:kinetic_weapon` component in the content config keep their Java `firstperson_righthand` rest
  pose and perform spear thrust, kinetic charge/couch, sway and hit recoil animations around the Java hand
  pivot in first person, alongside Bedrock's third-person spear arm, swimming and crawling poses.
- Armor on the body when the content config gives the item an `equipment` entry: the layers of its
  equipment asset are drawn with Bedrock's armor geometry. See [Armor](armor.md).
- Player animations: custom bows, crossbows, shields, tridents and spears move the player's arms like the
  vanilla ones (drawing, charging, blocking, throwing, thrusting), and custom items swing in first person. See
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

## Items left out

For animated mobs, use [custom entities](../custom-entities.md). Item exclusions only
affect the Java resource pack. Portal reads the engine's `.bbmodel` files separately. Keep any
item mappings needed for [display fallback](../../limitations.md#custom-entities). For the bones of
converted models, [`bone-items`](../custom-entities.md#bone-items) does this without listing them.

Server packs often contain items nobody holds. ModelEngine puts every bone of its entity models in the
`modelengine` namespace, and ItemsAdder registers each bone twice: as a definition under
`assets/modelengine/items/` and as a `custom_model_data` of `leather_horse_armor`. Its internal player-model
parts sit in `_iainternal` in the same way.

`exclude` of an entry in a [content config](../config.md) leaves out the item it matches:

- `items.modern` matches 1.21.4+ definitions by id: `"modelengine:*": { "exclude": true }` leaves out every
  definition of that namespace.
- `items.legacy` matches pre-1.21.4 overrides by vanilla item, `custom_model_data` or model path, one
  override at a time.

An excluded item neither becomes an item of the Bedrock pack nor stays in the Geyser mapping. Excluding a
namespace with `items.modern` does not by itself leave out the variants of other items whose model is in it:
for pre-1.21.4 overrides, add an `items.legacy` entry. Nothing is excluded unless a content config says so.
