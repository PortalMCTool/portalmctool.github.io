---
title: Armor
icon: lucide/shield
---

# Armor

A custom armor item is still an item: it has a model, an icon and a vanilla item. But Bedrock also has
to draw it on the player or mob while it is worn. Portal does that when the
[content config](../config.md) gives the item an `equipment` entry.

## What is converted

- The armor texture, from an equipment asset or, for a pack before 1.21.4, a texture you name.
- The layers of that asset: `humanoid` for the helmet, chestplate and boots, `humanoid_leggings` for
  leggings, and `wings` for [elytra](#elytra). Several layers are stacked in order.
- Dyeable layers use the stack's dye colour when worn and the equipment asset's colour before dyeing.
- An attachable that wears the armor: Bedrock's vanilla armor geometry for the slot, the armor
  material and its own render controller. The held-item parts only run while the item is **not**
  worn, and the player's skin layer below the armor is hidden.
- The Geyser mapping: the armor slot, a stack size of 1 and the protection value.

## Configure it

```json title="portal.json"
{
  "format_version": 1,
  "items": {
    "modern": {
      "example:ruby_chestplate": {
        "base_item": "leather_chestplate",
        "equipment": {
          "slot": "chest",
          "asset": "example:ruby",
          "protection": 8
        }
      }
    }
  }
}
```

Give the item an armor vanilla item as its base item (`leather_chestplate`, `iron_helmet`...) so
players can wear it.

| Field | |
|---|---|
| `slot` | Required. `head`, `chest`, `legs`, `feet` or `body`. |
| `asset` | The equipment asset to read. Required for `body`. |
| `texture` | An armor texture instead, for a pack before 1.21.4, such as `minecraft:models/armor/leather_layer_1`. When both are given, the asset wins. |
| `protection` | Armor points shown on Bedrock. `0` (the default) leaves the protection value out. |

## Equipment asset

An equipment asset is `assets/<namespace>/equipment/<id>.json`:

```json
{
  "layers": {
    "humanoid": [{ "texture": "example:entity/equipment/humanoid/ruby" }],
    "humanoid_leggings": [{ "texture": "example:entity/equipment/humanoid_leggings/ruby" }]
  }
}
```

- For Minecraft 1.21.2 and 1.21.3 the file is under `assets/<namespace>/models/equipment/<id>.json`
  instead. Portal tries both, pack first and vanilla second.
- A layer can use `"dyeable": { "color_when_undyed": 10511680 }` to specify an undyed colour.
  Use `"dyeable": {}` for an overlay that appears when the stack is dyed. Portal also accepts
  `"dyeable": true` as shorthand for the default leather colour.
- A layer with `"use_player_texture": true` is the player's own skin. A Bedrock pack cannot do that,
  so it is left out with a warning.

## Textures

A layer texture is an id below `textures/`, for example `example:entity/equipment/humanoid/ruby` is
`assets/example/textures/entity/equipment/humanoid/ruby.png`.

If `textures/<id>.png` does not exist, Portal also tries
`entity/equipment/<layer>/<path>`. ItemsAdder writes the bare name of the layer
(`example:ruby`), while the file sits in the folder of the layer. A texture that is still missing is
reported, and the armor is not drawn.

## What the mapping gets

| | |
|---|---|
| `minecraft:equippable` | `{"slot": "<slot>"}`. |
| `minecraft:max_stack_size` | `1`. Bedrock cannot wear an item that stacks, so this value wins over `components` of the entry. |
| `bedrock_options.protection_value` | `equipment.protection`, when it is above 0. |

The report has an `Armor: n` line (plugin) or an `armor` line (command line) when items were also
drawn on the body. `n` counts items with at least one armor variant.

## Providers

With ItemsAdder or Nexo, the plugin reads the armor of their items itself and adds it below your
`portal.json` (see [Provider configs](../config.md#provider-configs)):

- **ItemsAdder**: `equipments` (modern) or `armors_rendering` (older), the `equipment.id` of the item
  (or `specific_properties.armor.custom_armor`), the slot, and the protection from
  `equipment.slot_attribute_modifiers.armor`. Shared `equipments` and `armors_rendering` definitions can
  live in separate YAML files or namespaces; `equipments` takes priority when both define the same ID.
- **Nexo** uses `Components.equippable.asset_id` or `model` to read the shared equipment asset
  from the generated Java pack, with `CustomArmor.id` as the default for a shared set. Portal can also
  read `CustomArmor.layer1` or `layer2` (including the older `Pack.CustomArmor` paths).
  Protection comes from additive armor modifiers that apply to the equipped slot.

For 3D hats, Portal reads ItemsAdder’s `behaviours.hat: true` or Nexo’s `Components.equippable.slot: HEAD`
without an armor asset or layer. The mapping keeps the base item (including `PAPER`), sets the head slot
and a stack size of one, and the attachable uses the item model’s head transform.

## Elytra

Install [Portal-Geyser](../../plugin/installation.md#geyser-extension) on the Geyser instance
that serves the pack. Use a Geyser build with custom glider support. Geyser sends a vanilla
elytra in the chest slot so Bedrock can glide. The extension tells each Bedrock client which
wing texture to draw on the wearer, including other players.

For a manual conversion, give the item a chest slot and its Java equipment asset ID.

```json title="portal.json"
{
  "items": {
    "modern": {
      "example:sky_elytra": {
        "base_item": "elytra",
        "equipment": { "slot": "chest", "asset": "example:sky" }
      }
    }
  }
}
```

In this example, `assets/example/equipment/sky.json` supplies the wings.

```json
{ "layers": { "wings": [{ "texture": "example:sky" }] } }
```

Put the wing texture at `assets/example/textures/entity/equipment/wings/sky.png`.
For a texture-only elytra, use `equipment.texture` with the full texture ID.
The plugin reads [ItemsAdder's `elytra.wings_texture`](https://wiki.itemsadder.com/adding-content/items/elytra/)
and Nexo's `Components.equippable.asset_id` and `CustomArmor.elytra` automatically.

The converter embeds the texture indices in the `.mcpack`. No separate wing configuration is
needed. Install the matching pack and item mapping together. Keep one Portal pack with wings
per player, since each one replaces `attachables/elytra.json`. Missing or conflicting tables
and an absent extension all leave the player with vanilla wings.

The Java stack must have `minecraft:glider` and be equippable in the chest slot. The held
model and inventory icon stay separate from the wings. Wing layers use their undyed colours.

## Mob armor

Use `equipment.slot: body` with an equipment asset. Nexo supplies this through
`Components.equippable.slot: BODY` and its asset ID. Portal uses the item's Bedrock ID to select the
attachable when equipped.

| Java layer | Bedrock wearer |
|---|---|
| `wolf_body` | Adult wolf |
| `horse_body` | Adult horse and zombie horse |
| `llama_body` or `llama_swag` | Adult llama and trader llama |

For horse armor and llama carpets, the generated pack overrides the matching client entity to enable
attachables. For a Nexo item with an explicit `Components.equippable.allowed_entity_types` list,
include `ZOMBIE_HORSE` to let players equip it on a zombie horse. A resource pack that overrides
the same entity can conflict. Geyser's horse inventory screen can reject custom item IDs.
Test equipping the item through interaction as well.
[Geyser issue #6535](https://github.com/GeyserMC/Geyser/issues/6535)

## Dye

Portal writes the Geyser v2 dyeable mapping when a model uses `minecraft:dye` or its equipment asset
has a dyeable layer. This requires a Geyser build with dyeable custom items. A dyeable item model can
have a separate inventory icon whose mask marks the pixels that receive the stack's colour.
[Geyser custom items](https://geysermc.org/wiki/geyser/custom-items/#bedrock-options)

Held items and items displayed on armor stands use Bedrock's dye material. In a flat model, the
layer index selects the tint. In a 3D model, each face's `tintindex` selects it. A face can
therefore keep its original colour even when it shares a sprite with a dyed face.

When worn, layers marked `dyeable` in the Java equipment asset use Bedrock's leather armor
materials. Layers with a fixed colour in the equipment asset keep that colour, including on items
with a dyeable inventory icon.

## Armor trims

Portal reads `paletted_permutations` from vanilla and pack atlases. An item definition with a
`trim_material` select can use a different recoloured sprite for each material, including darker
variants. Pack textures and palettes override the vanilla files. When a plugin overrides a vanilla
armor definition (`assets/minecraft/items/netherite_chestplate.json`...) to add `custom_model_data`
entries, Portal leaves the unmodified vanilla `trim_material` fallback branches untouched so vanilla
trimmed armor keeps its native 3D Bedrock appearance.

For custom humanoid armor (`head`, `chest`, `legs`, `feet`) whose definition does not list its own
`trim_material` cases, Portal automatically generates trimmed inventory icons for every trim material
in the loaded atlases (keeping the trim overlay undyed on dyeable armor icons). When worn, custom
humanoid armor declares `minecraft:is_armor` and `minecraft:trimmable_armors` and maps its base armor
texture to `textures.default` (`format_version` `1.20.60`, or `1.21.30` when dyeable) so Bedrock
composites the stack's worn trim pattern over the custom armor texture. Give the item a vanilla armor
`base_item` (`netherite_chestplate`, `leather_chestplate`...) so Geyser forwards the stack's trim
component to Bedrock. Portal does not export custom Java trim pattern artwork to Bedrock's trim
system.

## Limits

- Only items with an `equipment` entry are drawn on the body. A vanilla armor item without one keeps
  its icon only, with a warning.
- Mob armor is drawn on adult wolves, horses, zombie horses, llamas and trader llamas.

If the armor does not show up, see
[Troubleshooting](../../plugin/troubleshooting.md#armor-does-not-show-on-the-player).
