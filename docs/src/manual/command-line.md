---
title: Command line
icon: lucide/square-terminal
---

# Command line

The [Portal repository](https://github.com/PortalMCTool/Portal) has a Gradle task, `convertPack`, that converts a pack the way the plugin does and
then checks the result.

## Requirements

- JDK 25 (the Gradle wrapper is included, no Gradle install needed). See
  [Building and testing](../developer/building.md#requirements).
- Internet access the first time, to download the vanilla assets of the Minecraft version from Mojang. They
  are cached in `build/vanilla-cache/`.

## Run it

Clone it first (`git clone https://github.com/PortalMCTool/Portal.git`), then run from its root. Relative
paths are resolved from there. The arguments are those of the plugin's
[`/portal convert`](../plugin/usage.md#portal-convert), plus a few for the output. Provider names (`ia`,
`nexo`) are only resolved by the plugin: here, name the pack file or folder.

=== "Windows (PowerShell)"

    ```powershell
    .\gradlew.bat :core:convertPack --args="my_pack.zip"
    .\gradlew.bat :core:convertPack --args="my_pack.zip --config itemsadder --name MyPack"
    .\gradlew.bat :core:convertPack --args="my_pack.zip --overlay contents/swords/resourcepack --name MyPack"
    .\gradlew.bat :core:convertPack --args="https://www.dropbox.com/s/abc123/pack.zip?dl=0 --version 1.21.4"
    ```

=== "Linux / macOS"

    ```bash
    ./gradlew :core:convertPack --args="my_pack.zip"
    ./gradlew :core:convertPack --args="my_pack.zip --config itemsadder --name MyPack"
    ./gradlew :core:convertPack --args="my_pack.zip --overlay contents/swords/resourcepack --name MyPack"
    ./gradlew :core:convertPack --args="https://www.dropbox.com/s/abc123/pack.zip?dl=0 --version 1.21.4"
    ```

## Editor archive

Run `:core:exportPack` to create `output_test/export/pack.portal` and `export-diagnostics.txt`
without starting a server.

=== "Windows (PowerShell)"

    ```powershell
    .\gradlew.bat :core:exportPack --args="my_pack.zip"
    .\gradlew.bat :core:exportPack --args="my_pack.zip --config portal"
    ```

=== "Linux / macOS"

    ```bash
    ./gradlew :core:exportPack --args="my_pack.zip"
    ./gradlew :core:exportPack --args="my_pack.zip --config ./custom.json"
    ```

The input can be a ZIP file, a directory or an HTTPS link. The task accepts `--config`,
`--overlay`, `--datapack`, `--version`, `--format`, `--out`, `--cache`, `--name` and `--size` from the
[options below](#options). Only the [plugin command](../plugin/usage.md#portal-export)
can resolve ItemsAdder, Nexo and datapack providers automatically. An explicit config replaces the embedded one.
If neither exists, the project starts with an empty version 1 config.

`pack.portal` is a ZIP archive. Its catalog includes excluded entries so you can enable them again.

| Entry | Contents |
|---|---|
| `manifest.json` | Archive format version, converter version, pack name, Minecraft version and pack format. |
| `portal.json` | Your editable config, including patterns and unrecognized fields. |
| `items.json` | Modern definitions and legacy custom model data entries with their variants. |
| `blocks.json` | Changed block states, their model parts and a preview of the first model. |
| `biomes.json` | Discovered custom biomes with their climate, colors, fog and ambient precipitation defaults. |
| `fonts.json` | Java font IDs, characters, bitmap regions, heights and ascents. |
| `icons/` | Rendered PNG thumbnails for items, blocks and glyphs. |
| `textures/fonts/` | Original bitmap sheets with transparent padding preserved. |

Exporting a catalog does not install a pack or change the conversion output. Use
[`convertPack`](#run-it) with the edited `portal.json` to produce the Bedrock files.

## Options

| Option | Default | What it does |
|---|---|---|
| `<pack>` | required | A zip, a folder or an `https://` link (Dropbox and Google Drive share links work; it is saved in `<out>/download/`). `--pack <pack>` also works. |
| `--config <name\|path>` | the pack's `portal.json` | The [content config](../content/config.md): `content_configs/<name>.json` in the repository root, or a file path. Replaces the pack's `portal.json`; without either nothing is excluded or mapped. |
| `--displays <mode>` | pack setting or `auto` | [Display resources](../plugin/displays.md#choose-a-mode). Choose `portal`, `full`, `overlay`, `gde` or `off`. |
| `--overlay <dir>` | none | Read a pack folder below the pack, for files it does not have (repeatable). This is what the plugin does with `contents/*/resourcepack` of ItemsAdder. |
| `--datapack <dir\|zip>` | none | Scan a datapack folder or ZIP for `data/<namespace>/worldgen/biome/*.json` definitions (repeatable). See [Biomes](../content/biomes.md). |
| `--version <v>` | from `pack_format` | Minecraft version, for example `1.21.4`: vanilla assets and overlays. |
| `--format <n>` | from `pack_format` | Resource pack format to read the overlays for; also picks the version. `--version` wins over it. |
| `--out <dir>` | `output_test/convert` | Where the result goes. The previous pack and mapping there are replaced. |
| `--cache <dir>` | `build/vanilla-cache` | Where vanilla assets are kept. |
| `--name <name>` | `Portal Pack` | Pack name. The archive is its lower-case form with `_` for spaces. |
| `--size <px>` | `128` | Inventory icon size for 3D items, 16 to 1024. |
| `--no-fonts` | | Skip font sheets and [chest backgrounds](../content/fonts.md#chest-backgrounds). |
| `--no-remap` | | Convert only the glyphs that can stay at their own character. |
| `--font-scaling <mode>` | `pixel` | `pixel`, `smooth` or `sharp`. See [Fonts & Emoji](../content/fonts.md#sharp-textures). |
| `--font-max-sheet <px>` | `1024` | Largest glyph sheet side. |
| `--no-sounds` | | Do not convert sounds. See [Sounds](../content/sounds.md). |
| `--no-player-animations` | | Omit the first-person swing, its player entity, the custom spear grip animation, and the animation controllers for custom bows, crossbows, shields, tridents and spears. See [`convert.player-animations`](../plugin/configuration.md#convert). |
| `--no-blocks` | | Do not convert custom blocks. See [Blocks](../content/blocks.md). |
| `--no-tooltips` | | Skip [inventory tooltips](../content/tooltips.md), including the default and all named styles. |
| `--no-languages` | | Do not convert language files. See [Languages](../content/languages.md). |
| `--no-biomes` | | Do not convert custom biome mappings or biome colormaps. See [Biomes](../content/biomes.md). |

By default the Minecraft version is the one of the `pack_format` in the pack's `pack.mcmeta`, and the overlays
are read for that format. A pack that declares no known format uses the latest release, with a warning.

Mapping, exclusion and item options are set in a content config (`items.modern`, `items.legacy`,
`items.base_item`), not on the command line.

## Output

With Portal displays enabled, the display table is inside the `.mcpack`. Install the matching
[Portal-Geyser extension](../plugin/installation.md#geyser-extension) and the generated files together.
`--displays overlay` requires a full display pack. The separate `--overlay <dir>` option adds Java input assets.
Only the Paper plugin creates `display-bundle.json` for checked [GDE migration](../plugin/display-migration.md).

```text
output_test/convert/
├── portal_pack.mcpack   # for Geyser's packs/
├── items_mapping.json   # for Geyser's custom_mappings/
├── blocks_mapping.json  # for Geyser's custom_mappings/, when the pack has custom blocks
├── biomes_mapping.json  # for Geyser's custom_mappings/, when custom biomes were converted
├── locales/             # for Geyser's locales/overrides/, when the pack has language files
├── font_remap.json      # glyph changes and named tooltip markers for plugins/Portal/
├── path_map.json        # when optimizer.write_path_map is enabled
├── diagnostics.txt      # messages and optimizer statistics when enabled
└── pack/                # the unpacked Bedrock pack
```

The console shows a summary; the numbers below are an example and depend on the pack:

```text
pack      my_pack.zip (reading overlays for format 75)
vanilla   1.21.11 [1.21.11 (pack_format 75 of pack.mcmeta)]
config    portal.json of the pack
found     30 item definitions, 2 vanilla items with overrides
excluded  modelengine (212 definitions); items.modern of portal.json changes this
built     30 items
converted 30 items, 61 variants (0 items and 2 variants skipped), 412 files in 5321 ms
fonts     12 glyphs on 1 pages, 19 characters to replace for Bedrock players
remap     output_test/convert/font_remap.json (copy to plugins/Portal/ and run /portal reload)
sounds    24 definitions, 31 audio files (2.3 MB), names from GeyserMC/mappings@6e7d6c5573
blocks    2 blocks, 40 states, block states of Minecraft 26.4 (--no-blocks leaves them out)
languages 2 locales, 48 entries (--no-languages leaves them out)
armor     3 items are also drawn on the body (equipment of the content config)
player    3 files: the first-person arm swing and player entity, plus the player's animation controllers (--no-player-animations leaves them out)
mcpack    output_test/convert/portal_pack.mcpack (812 KB)
mapping   output_test/convert/items_mapping.json
blocks    output_test/convert/blocks_mapping.json
locales   output_test/convert/locales
check     every geometry, texture, animation and render controller exists
in game   copy the .mcpack to Geyser's packs folder, items_mapping.json and blocks_mapping.json to its custom_mappings folder, and locales/*.json to its locales/overrides folder, then restart Geyser
messages  0 errors, 14 warnings, 3 infos, all in .../output_test/convert/diagnostics.txt
```

It also lists the first 25 warnings, and the files whose path inside the pack is longer than 100 characters
(those can fail on Windows Bedrock clients).

The `sounds` line says which copy of Geyser's sound table named the sounds (see
[Sounds](../content/sounds.md#how-a-sound-reaches-a-bedrock-player)). The `blocks` line says which release's
list of block states the custom blocks were checked against (see [Blocks](../content/blocks.md)).

The exit code is `1` when the pack, the content config or an option cannot be used, or the check fails.
