---
title: Content config
icon: lucide/file-cog
---

# Content config (`portal.json`)

A content config tells Portal two things only the owner of a pack knows:

- which **namespaces to leave out** (items nobody holds, such as ModelEngine bones);
- which **vanilla item** each custom item replaces on Bedrock.

```json title="portal.json"
{
  "format_version": 1,
  "items": {
    "exclude": ["modelengine"],
    "map": {
      "example:ruby": { "vanilla_item": "diamond" },
      "example:gems/sapphire": { "vanilla_item": "emerald" }
    }
  }
}
```

The plugin, the command line and the GitHub Actions workflow all read the same file.

## Where it comes from

Portal uses **one** config, never a mix of two:

1. **A config you name.** `--config <name>` on the plugin reads `plugins/Portal/content_configs/<name>.json`.
   The command line also takes a path, and the workflow takes a link (`config_url`). When you name one, the
   `portal.json` inside the pack is ignored completely.
2. **Otherwise, the pack's own `portal.json`**, at the root of the pack (next to `pack.mcmeta`), if there is
   one.
3. **Otherwise, nothing**: no namespace is left out and no item gets a vanilla item from a config.

The report of each conversion says which one was used.

!!! warning "Nothing is excluded by default"

    Earlier versions left the `modelengine` namespace out on their own. Now only a config does that. A pack
    with ModelEngine models and no config converts every bone: on one ItemsAdder pack that was 1002 variants
    and 4.1 MB instead of 148 variants and 1.1 MB. Add `"modelengine"` to `items.exclude` to keep it small:

    ```json
    { "format_version": 1, "items": { "exclude": ["modelengine"] } }
    ```

## Keys

The file has two keys at the top, `format_version` and `items`; everything about items is inside `items`.
Both `items.exclude` and `items.map` are optional.

`format_version`
:   `1`. Another value is reported and the file is read as version 1.

`items.exclude`
:   A list of namespaces to leave out. A namespace is left out in two places: the item definitions under
    `assets/<namespace>/items/`, and the variants of any other item whose model is in that namespace
    (ItemsAdder lists every ModelEngine bone a second time as a `custom_model_data` of
    `leather_horse_armor`). See [Items](items.md#namespaces-left-out). `minecraft` also leaves out the
    `custom_model_data` overrides of older packs.

`items.map`
:   The vanilla item of each item, by item id. The id is the file under `assets/<namespace>/items/`:
    `assets/example/items/gems/sapphire.json` is `example:gems/sapphire`; an id without namespace means
    `minecraft:`. Each entry is an object with `vanilla_item`, the name of a vanilla item of the Minecraft
    version used (`diamond` or `minecraft:diamond`).

    For an older pack (before 1.21.4) the items are the vanilla items whose model has `custom_model_data`
    overrides: `minecraft:<model file name>`, for example `minecraft:paper`. All the overrides of that item
    follow its entry together; a single `custom_model_data` value cannot be left out or mapped on its own.

!!! note "Files written for an earlier version"

    Earlier files had `exclude` at the top and the item ids directly under `items`. These are not read any
    more and nothing converts them: an `exclude` at the top is reported as `Unknown key 'exclude'`, and an
    item id directly under `items` as `Unknown key 'items.<id>'`. Move them to `items.exclude` and
    `items.map`.

## Choosing the vanilla item

For each item, the first that applies wins:

1. Its entry in `items.map` of the config.
2. The vanilla item the definition already is: `assets/minecraft/items/diamond_sword.json` is a
   `diamond_sword`, and `custom_model_data` overrides belong to the item whose model they are in.
3. `--vanilla-item` of the conversion.
4. `convert.vanilla-item` in the plugin's `config.yml`.
5. `paper`.

Pick the vanilla item your server really gives players for that custom item (see your item plugin's
configuration): Geyser can only swap in the custom item while the player holds that vanilla item.

## Mistakes it reports

A config never stops a conversion over a single bad value; it reports it in `diagnostics.txt` and skips it.

| Problem | Message in `diagnostics.txt` |
|---|---|
| A key other than `format_version` and `items` at the top (for example an old `exclude`) | `Unknown key '<key>' is ignored` |
| `items` is not an object | `'items' must be an object with 'exclude' and 'map'; ignored` |
| A key other than `exclude` and `map` inside `items` | `Unknown key 'items.<key>' is ignored` |
| `items.exclude` is not a list | `'items.exclude' must be a list of namespaces; ignored` |
| An entry of `items.exclude` is not a text | `'items.exclude' has an entry that is not a namespace: ...` (that entry is skipped) |
| `items.map` is not an object | `'items.map' must be an object of item ids; ignored` |
| A key of `items.map` is not an item id | `'<key>' is not an item id; skipped` |
| An entry of `items.map` is not an object | `items.map.<id> must be an object; skipped` |
| A key other than `vanilla_item` in an entry | `items.map.<id>.<key> is ignored` |
| `vanilla_item` is not a text | `items.map.<id>.vanilla_item must be an item name; skipped` |
| `vanilla_item` is missing | Nothing: that entry gives no vanilla item. |
| `vanilla_item` is not a vanilla item of the version used | Error on that item. It does not fall back to the next choice: unless it is a vanilla item itself, it is skipped. |
| An entry of `items.map` matches no item of the pack | `items.map.<id> matches no item of the pack` |
| `format_version` is not `1` | `format_version is ... but only 1 is known; reading the file as version 1` |

Apart from the "not a vanilla item" error, these are warnings: the rest of the file is still used. These stop
the conversion instead:

| Problem | What happens |
|---|---|
| The file is not JSON, or not a JSON object | The conversion stops: "The content config cannot be used". |
| The file is bigger than 1 MB | The conversion stops: "The content config cannot be used". |
| `--config` names a file that does not exist, or a bad name | The conversion stops and says where the file should be. |

Config names may use letters, digits, `_`, `-` and `.` (up to 64 characters), cannot start with `.` and
cannot contain `..`. `--config itemsadder` and `--config itemsadder.json` are the same file.
