---
title: Content config
icon: lucide/file-cog
---

# Content config (`portal.json`)

A content config tells Portal what each item of a pack should be on Bedrock: which items to leave
out, which vanilla item each one replaces, what it is called, whether it may be held in the offhand,
where it appears in the creative menu and, for armor, how it is drawn on the player. It can also add
raw Geyser item components, override [blocks](#blocks), and select [chest backgrounds](#fonts).

```json title="portal.json"
{
  "format_version": 1,
  "items": {
    "base_item": "paper",
    "allow_offhand": true,
    "modern": {
      "modelengine:*": { "exclude": true },
      "example:ruby": {
        "base_item": "diamond",
        "display_name": "Ruby",
        "creative_category": "equipment"
      },
      "example:ruby_chestplate": {
        "base_item": "leather_chestplate",
        "allow_offhand": false,
        "equipment": { "slot": "chest", "asset": "example:ruby", "protection": 8 }
      }
    },
    "legacy": {
      "leather_chestplate": {
        "*": { "creative_category": "equipment" },
        "10000": { "exclude": true },
        "item/armor/ruby_chestplate": { "display_name": "Ruby Chestplate" }
      }
    }
  }
}
```

The plugin, the command line and the GitHub Actions workflow all read the same file.

## Where it comes from

Portal uses **one** user config, never a mix of two:

1. **A config you name.** `--config <name>` on the plugin reads `plugins/Portal/content_configs/<name>.json`.
   The command line also takes a path, and the workflow takes a link (`config_url`). When you name one,
   the `portal.json` inside the pack is ignored completely.
2. **Otherwise, the pack's own `portal.json`**, at the root of the pack (next to `pack.mcmeta`), if
   there is one.
3. **Otherwise, nothing**: no item is left out and no item option is set.

The plugin can also read ItemsAdder, Nexo and datapack metadata for any source. It checks those entries
**below** yours (see [Provider configs](#provider-configs)).
The report of each conversion says which config was used.

## Display resources

Set `displays` at the top level. For example, a pack that should provide a display base even with
no custom items or blocks can use this file.

```json title="portal.json"
{
  "format_version": 1,
  "displays": "full"
}
```

The default is `auto` (also accepted as `portal`). See [all modes](../plugin/displays.md#choose-a-mode).
On Paper, an automatic server mode accepts `full`, `overlay` or `off` from the pack. A pack cannot
switch a Portal server to `gde`. Select `gde` explicitly in `geyser.display-mode` for legacy installs.
An explicit non-automatic server mode or CLI override must agree with any non-automatic pack setting.

## Matching entries

### `items.modern`

The keys of `items.modern` are matched against the id of a 1.21.4+ item definition, the file under
`assets/<namespace>/items/` (`example:gems/sapphire`):

| Key | Matches |
|---|---|
| `example:ruby` | That item only. |
| `example:gems/*` | Every item whose id starts with `example:gems/`. |
| `example:*` | Every item in the `example` namespace. |
| `*` | Every item. |

A key is an exact id, a prefix ending in `*`, or `*`; only one `*` is allowed, at the end. An exact
id beats a prefix, and a longer prefix beats a shorter one: for `example:gems/sapphire`, the order is
`example:gems/sapphire`, `example:gems/*`, `example:*`, `*`.

**One entry matches, and nothing is merged.** A field an entry does not set falls back to the
default of `items` (`base_item`, `allow_offhand`) or stays unset; it does not come from a less
specific entry:

```json
"items": {
  "allow_offhand": true,
  "modern": {
    "example:*": { "allow_offhand": false, "display_name": "Example" },
    "example:ruby": { "display_name": "Ruby" }
  }
}
```

`example:ruby` gets `display_name: Ruby` and `allow_offhand: true` from the default, not `false`
from `example:*`.

### `items.variants`

Several custom items can share one modern item ID. In the [editor](https://portalmctool.github.io/editor/),
open **Items → Variants** or select a model inside an item. **Editing this model** changes only that
model. **Entire item** edits the parent rule.

Use an exact Java item ID followed by an exact model ID. The same model under a different
item ID has its own settings. All predicates pointing to the same model within an item share
one rule. The `minecraft:` prefix is optional. A cast model has its own path and needs its own
entry if it should use the same settings.

```json title="portal.json"
{
  "format_version": 1,
  "items": {
    "variants": {
      "minecraft:fishing_rod": {
        "example:item/heart/fishing_rod": { "display_name": "Heart of the Sea" },
        "example:item/heart/fishing_rod_cast": { "display_name": "Heart of the Sea" },
        "example:item/anubis/fishing_rod": { "exclude": true }
      }
    }
  }
}
```

A variant rule takes priority over `items.modern` and provider options for that model.
It wins as a whole. When you first edit a model, the editor copies the current parent
options into the override except `base_item`, which always belongs to the entire item.
Reset the model to follow the parent again. Other models keep their own matching rules.

### `items.legacy`

`items.legacy` is for pre-1.21.4 packs, whose custom items are `custom_model_data` overrides of a
vanilla item's model:

- `"*"` sets options for every override.
- A vanilla item (`leather_chestplate`, or `minecraft:leather_chestplate`) holds that item's
  entries:
    - `"*"`: every override of the item;
    - a number (`"10000"`): that `custom_model_data` value;
    - a model path (`"item/armor/ruby_chestplate"`): the overrides that use that model. The
      `minecraft:` namespace is optional, so `item/armor/ruby_chestplate` and
      `minecraft:item/armor/ruby_chestplate` are the same key.

The most specific entry wins: the `custom_model_data` or model entry, then `*` of the vanilla item,
then `*` of `items.legacy`.

`base_item` is not allowed here: a legacy override already belongs to a vanilla item, and replacing
it would display differently from Java. The entry is still read for its other fields.

### Provider configs

Portal checks your entries first, then the [selected providers](../plugin/usage.md#providers)
in order. The first matching entry wins as a whole, including for armor and base items.
The one exception is a thrown trident's display entity. Your file cannot set it, so Portal keeps
the display settings of the first matching provider.

Because your entry wins whole, a pattern such as `"*"` or `"myserver:*"` also hides the armor, base
item or other item options a provider gives the items it matches. Portal reports each such pattern
once in `diagnostics.txt`; give those items their own exact entries, or narrow the pattern.

For ItemsAdder, `material` (or `resource.material`, defaulting to `paper` when omitted) provides
`base_item` for modern 1.21.4+ definitions (`graphics`, `item_model` or top-level `material`). Portal
matches `<namespace>:<item>`, the generated `<namespace>:ia_auto/<item>` definition and any explicit
`item_model`, and resolves `equipments` and `armors_rendering` across separate YAML files and namespaces.

For Nexo, `material` in the item's YAML, including values inherited from item templates, provides
`base_item` for its 1.21.4+ definitions. Portal uses
`Components.item_model` when set. Otherwise, it matches the default `nexo:<item_id>` and the generated
item ID derived from `Pack.model`. Several materials can share the same item definition.
For armor that uses Custom Model Data, Portal matches the declared `Pack.custom_model_data` or model
path within the armor's base material.

For [datapacks](../plugin/configuration.md#datapacks), Portal reads static recipe results and loot table
item entries, including `set_components`, static `set_custom_model_data`, `sequence` and `reference`
modifiers resolved from the selected datapacks' `item_modifier` files (or pre-1.21 plural directories
`recipes`, `loot_tables`, `item_modifiers`, `functions` for targets before 1.21). For example, a result
with `id: "minecraft:diamond"` and `minecraft:item_model: "gems:ruby"` sets the base of
`assets/gems/items/ruby.json` to `minecraft:diamond`. Portal also reads `equippable` slots, equipment
assets (`asset_id` or 1.21.2–1.21.3 `model`), and flat armor `protection` from `attribute_modifiers`. For a
vanilla item (either a 1.21.4+ `items/` definition or a legacy `models/item/` override), an integer
`custom_model_data` or the first value of `floats` can select an exact threshold for equipment. Using
another vanilla item's model leaves that definition's original base item in place.

Portal also reads literal items in `data/<namespace>/function/*.mcfunction` (or `functions/` before 1.21)
and its subfolders. For example, this command maps `gems:ruby` to `minecraft:diamond` without a separate
`portal.json` entry.

```mcfunction
execute as @a run give @s minecraft:diamond[minecraft:item_model="gems:ruby"]
```

The reader recognizes `give`, `item replace ... with` and complete item stacks in `summon`, `data merge`,
`data modify ... value`, `setblock` and `fill`. It can read item displays, passengers, container items,
vault keys and villager trades. Updates to individual components and values nested in `custom_data` are
ignored. Portal scans each function independently, including functions the server may never call. Recipe
and loot table entries across the selected datapacks take precedence over functions for the same item and
base.

Providers can also match a model across item IDs. In `portal.json`, use
[`items.variants`](#itemsvariants) to target the model under a specific item ID.

## Fields

### Defaults of `items`

`base_item`
:   The vanilla item of every 1.21.4+ item that has none of its own (its definition is not a vanilla
    item) and whose entry does not set one. Absent means `paper`. See
    [Choosing the vanilla item](#choosing-the-vanilla-item).

`allow_offhand`
:   Whether items may be held in the offhand, unless an entry says otherwise. When neither sets it,
    nothing is written and Geyser's own default applies.

### An entry

Entries in `items.modern`, `items.variants` and `items.legacy` take the same fields except `base_item` (modern definition only).

`exclude`
:   Leave the item out. An excluded modern definition is skipped unless a variant opts back in. For
    `items.legacy`, the override is skipped while it is built. `false` turns an exclusion off for a
    more specific entry.

`base_item`
:   The vanilla item the item replaces on Bedrock (`diamond` or `minecraft:diamond`). `items.modern`
    only.

`display_name`
:   The name shown on Bedrock: a text, or a text component (a JSON object or array).

`allow_offhand`
:   Whether this item may be held in the offhand.

`creative_category`
:   The creative menu tab: `none`, `construction`, `nature`, `equipment` or `items`. Another value is
    written as given, with a warning that Geyser may reject it.

`creative_group`
:   The creative menu group, such as `itemGroup.name.sword`.

`equipment`
:   Draw the item as [armor](items/armor.md) on the player or a supported mob. An object with `slot`
    (`head`, `chest`, `legs`, `feet` or `body`), `protection` (armor points, `0` by default), and
    `asset` (an equipment asset) or `texture` (an armor texture, for a pack before 1.21.4).
    The `body` slot requires an asset with a supported mob layer.

`components`
:   Raw Geyser item components, written to the mapping as they are, for example
    `{"minecraft:max_damage": 320}`. The components of an armor item that Portal sets itself
    (`minecraft:equippable`, `minecraft:max_stack_size`) win over this object; a value it would
    replace is reported.

## Pack optimizer

Add an `optimizer` object at the top level of `portal.json`. Paper inherits each omitted setting from
[config.yml](../plugin/configuration.md#optimizer), where optimization is enabled by default.
The command line and the Convert workflow default to disabled and use the other values shown below.

```json
{
  "optimizer": {
    "enabled": true,
    "shorten_paths": true,
    "minify_json": true,
    "deduplicate_textures": true,
    "compression_level": 6,
    "validate": true,
    "write_path_map": false
  }
}
```

Set only `{"optimizer":{"enabled":false}}` to disable optimization for one pack. Explicit `false` and `0` override server values.

| Setting | Effect |
| --- | --- |
| `shorten_paths` | Gives generated models, attachables, animations, render controllers, culling files, textures and audio short, stable names. Preserves fixed client paths and Geyser identifiers. |
| `minify_json` | Removes JSON formatting inside the pack. External mappings stay readable. |
| `deduplicate_textures` | Shares byte-identical PNGs and TGA masks within each asset category. |
| `compression_level` | Sets ZIP compression from 0 to 9. Higher levels can take longer. |
| `validate` | Checks references and mappings before packaging. A failed check stops installation. |
| `write_path_map` | Writes `path_map.json` beside the archive for debugging. It can reveal original asset names. |

The **Pack Optimizer** section at the end of `diagnostics.txt` reports file counts, duplicate
textures, longest paths, JSON and unpacked sizes, ZIP level, validation status and final archive size.
The percentage measures the change in unpacked size. Compare the final archive size with an
unoptimized run to measure download savings. Diagnostics and the optional path map stay outside the pack.
Short names do not prevent extraction of assets.

## Fonts

Group characters by their full Java font ID. Inside each font, use one character or its Unicode
escape per key. An exact font and character pair replaces the entire rule for that character
under `*`. A flat character key directly under `fonts` is invalid.

```json title="portal.json"
{
  "format_version": 1,
  "fonts": {
    "*": { "\uE201": { "exclude": true } },
    "minecraft:default": {
      "\uE000": {
        "gui": {
          "enable": true,
          "rows": 3,
          "offset": [-8, 2],
          "size": [192, 170],
          "hide_title": false
        }
      },
      "\uE002": {
        "gui": { "enable": false }
      }
    },
    "minecraft:uniform": {
      "\uE000": { "gui": { "enable": true } },
      "\uE201": { "exclude": false }
    }
  }
}
```

Omit `rows` and `offset` inside `gui` to use **Auto** row sizing (1–6 rows) and **Auto** offset (`y = 17 - ascent`, dynamic `x` from chest titles on Paper). Set `{"gui": {"enable": false}}` to stop an auto-detected bitmap from being converted as a chest background.

**Enabling GUI always forces exclusion from the font sheet**, even with `"exclude": false` or
no `exclude` field. Portal uses the font of the character in the Java chest title to select the background.
With GUI disabled, `exclude: true` skips the glyph and adds it to the removal list when remapping
is enabled. Clear `exclude` as well to restore normal font conversion.

See [Chest backgrounds](fonts.md#chest-backgrounds) for positioning and matching.

## Blocks

`blocks` tells Portal what to do with a custom block state: leave it out, give it a light level, or
choose how it is drawn.
It has two objects:

- `blocks.states` matches the vanilla block state the model replaces. Keys are `*`, a block
  (`note_block` or `minecraft:note_block`), or a block with named properties
  (`minecraft:note_block[instrument=banjo,note=1]`).
- `blocks.models` matches the Java model id of the block. Keys are an exact id or a `*` prefix
  (`example:block/*`).

The most specific model entry wins, else the state entry that names the most properties (a full
state beats a block, beats `*`). One entry wins whole; a field it does not set is not taken from a
less specific entry.

Fields:

- `exclude`: leave that block state out.
- `light_emission`: the light level, `0` to `15`.
- `render_method`: how Bedrock draws the texture (`opaque`, `alpha_test`, `alpha_test_single_sided`,
  `blend`, `double_sided`). When it is not set, Portal picks it from the texture's transparency.

When the pack comes from ItemsAdder or Nexo, the plugin can add `blocks.models` light entries for
custom blocks whose light level it knows. Your config wins over them.

```json
{
  "format_version": 1,
  "blocks": {
    "states": {
      "minecraft:note_block[instrument=banjo]": { "exclude": true }
    },
    "models": {
      "example:block/ruby_lamp": { "light_emission": 12 },
      "example:block/glass": { "render_method": "blend" }
    }
  }
}
```

## Biomes

`biomes` configures Geyser custom biome mappings ([Biomes](biomes.md)): leave a biome out, override its colors,
fog, tags or ambient particles, or define a standalone custom biome without a datapack file.

Keys are an exact Java biome id (`stellarity:crystal_crags`, `plains`), a prefix ending in `*` (`stellarity:*`,
`stellarity:cave/*`) or `*`. The most specific matching entry wins whole.

Fields:

- `exclude`: omit the biome from `biomes_mapping.json`.
- `bedrock_identifier`: explicit Bedrock biome identifier (`namespace:name` using `[a-z0-9._-]`, not `minecraft`
  or `geyser_auto`; bare names use `geyser_custom:<name>`). Allowed on exact biome entries only.
- `tags`: array of Bedrock biome tag strings (`[a-z0-9_.]` with optional namespace, not `minecraft:`).
- `sky_color`, `fog_color`, `water_color`, `water_fog_color`, `grass_color`, `foliage_color`, `dry_foliage_color`:
  `#rrggbb` hex strings (or 24-bit RGB integers).
- `water_surface_opacity`: number from `0.0` to `1.0`.
- `water_fog_end_distance`: non-negative distance in blocks.
- `precipitation`: `{"type": "ash|white_ash|red_spores|blue_spores", "density": <number >= 0>}`, or `null` /
  `false` to clear any ambient particle from the datapack.

```json
{
  "format_version": 1,
  "biomes": {
    "stellarity:*": {
      "tags": ["the_end"],
      "water_surface_opacity": 0.65
    },
    "stellarity:crystal_crags": {
      "bedrock_identifier": "stellarity:crystal_crags",
      "tags": ["the_end"],
      "sky_color": "#1a0a2e",
      "fog_color": "#2a1245",
      "water_color": "#6b4ce6",
      "water_fog_color": "#25135e",
      "water_fog_end_distance": 48.0,
      "grass_color": "#8e66ff",
      "precipitation": { "type": "blue_spores", "density": 0.25 }
    },
    "stellarity:internal_void": { "exclude": true }
  }
}
```

## Choosing the vanilla item

For each item, the first that applies wins:

1. `base_item` of its `items.modern` entry (a legacy entry cannot change it).
2. The vanilla item the definition already is: `assets/minecraft/items/diamond_sword.json` is a
   `diamond_sword`, and `custom_model_data` overrides belong to the item whose model they are in.
3. `items.base_item` of the config.
4. `paper`.

Pick the vanilla item your server really gives players for that custom item (see your item plugin's
configuration): Geyser can only swap in the custom item while the player holds that vanilla item.

## Mistakes it reports

Most invalid item options produce a warning in `diagnostics.txt` and are skipped.
An unknown `displays` value or a conflict with the selected [display mode](#display-resources)
stops conversion before installation.

| Problem | Message in `diagnostics.txt` |
|---|---|
| A key other than `format_version`, `items`, `blocks`, `biomes`, `fonts`, `displays` and `optimizer` at the top | `Unknown key '<key>' is ignored` |
| `items` is not an object | `'items' must be an object; ignored` |
| A key other than `base_item`, `allow_offhand`, `modern` and `legacy` inside `items` | `Unknown key 'items.<key>' is ignored` |
| `items.modern` is not an object | `'items.modern' must be an object of item ids or patterns; ignored` |
| A `items.modern` key is not an item id | `'<key>' is not an item id; skipped` |
| A `items.modern` key has a `*` in the middle or more than one | `'<key>' is not a pattern: only a single '*' at the end is supported; skipped` |
| An entry is not an object | `items.modern.<key> must be an object; skipped` |
| `items.legacy` is not an object | `'items.legacy' must be an object; ignored` |
| A `items.legacy` key is not a `minecraft` item | `'items.legacy.<key>' is not a minecraft item; skipped` |
| An entry of a legacy item is not an object | `items.legacy.<item> must be an object; skipped` |
| An entry of a legacy item is not an object | `items.legacy.<item>.<key> must be an object; skipped` |
| `exclude` or `allow_offhand` is not a boolean | `<path>.exclude must be true or false` |
| `base_item` is under `items.legacy` | `<path>.base_item is not allowed for a legacy item (it would display differently from Java); ignored` |
| `base_item` is not a text or not an item name | `<path>.base_item must be a non-empty text` / `<path>.base_item '<x>' is not an item name` |
| `display_name` is not a text or text component | `<path>.display_name must be a text or a text component` |
| `creative_category` is not one of the known ones | `<path>.creative_category '<x>' is not one of none, construction, nature, equipment, items; Geyser may reject it` |
| `creative_group` is not a text | `<path>.creative_group must be a non-empty text` |
| `equipment` is not an object | `<path>.equipment must be an object with 'slot' and 'asset'` |
| `equipment.slot` is missing or unknown | `<path>.equipment.slot must be head, chest, legs, feet or body; equipment ignored` |
| `equipment.slot` is `body` without an asset | `<path>.equipment needs an asset for the body slot; equipment ignored` |
| `equipment.asset` or `equipment.texture` is not an id | `<path>.equipment.asset must be an equipment asset id; ignored` / `<path>.equipment.texture must be a texture id; ignored` |
| `equipment` has neither `asset` nor `texture` | `<path>.equipment needs an asset or a texture; equipment ignored` |
| `equipment.protection` is not a number or negative | `<path>.equipment.protection must be a number` / `... must not be negative; using 0` |
| `components` is not an object | `<path>.components must be an object of Geyser item components` |
| A key of an entry is unknown | `<path>.<key> is ignored` |
| `items.modern` entry matches no item | `items.modern.<pattern> matches no item of the pack` |
| A legacy item or number matches nothing | `items.legacy.<item> matches no item of the pack` / `items.legacy.<item>.<n> matches no override of the pack` |
| `base_item` is not a vanilla item of the version used | Error on that item: `'<x>' is not a vanilla item of <version>`. The item is skipped unless it is a vanilla item itself. |
| A component is one the converter sets for armor | `components.<key> is set by the converter for this armor item; the content config value is ignored` |
| `format_version` is not `1` | `format_version is <x> but only 1 is known; reading the file as version 1` |
| A pattern hides what a provider says about some items | `The entry '<pattern>' hides what the plugin's config says about <n> variants (armor, base item, display entity): ...` |

These stop the conversion instead:

| Problem | What happens |
|---|---|
| The file is not JSON, or not a JSON object | The conversion stops: "The content config cannot be used". |
| The file is bigger than 1 MB | The conversion stops: "The content config cannot be used". |
| `--config` names a file that does not exist, or a bad name | The conversion stops and says where the file should be. |

Config names may use letters, digits, `_`, `-` and `.` (up to 64 characters), cannot start with `.` and
cannot contain `..`. `--config itemsadder` and `--config itemsadder.json` are the same file.
