---
title: Command line
icon: lucide/square-terminal
---

# Command line

The [converter repository](https://github.com/PortalMCTool/converter) has a Gradle task, `convertPack`, that converts a pack the way the plugin does and
then checks the result.

## Requirements

- JDK 25 (the Gradle wrapper is included, no Gradle install needed). See
  [Building and testing](../developer/building.md#requirements).
- Internet access the first time, to download the vanilla assets of the Minecraft version from Mojang. They
  are cached in `build/vanilla-cache/`.

## Run it

Clone it first (`git clone https://github.com/PortalMCTool/converter.git`), then run from its root. Relative paths are resolved from there.

=== "Windows (PowerShell)"

    ```powershell
    .\gradlew.bat :core:convertPack --args="--pack my_pack.zip"
    .\gradlew.bat :core:convertPack --args="--pack my_pack.zip --vanilla paper --name MyPack --format 84"
    ```

=== "Linux / macOS"

    ```bash
    ./gradlew :core:convertPack --args="--pack my_pack.zip"
    ./gradlew :core:convertPack --args="--pack my_pack.zip --vanilla paper --name MyPack --format 84"
    ```

## Options

| Option | Default | What it does |
|---|---|---|
| `--pack <zip\|folder>` | required | The Java resource pack. |
| `--out <dir>` | `output_test/convert` | Where the result goes. The previous pack and mapping there are replaced. |
| `--cache <dir>` | `build/vanilla-cache` | Where vanilla assets are kept. |
| `--format <n>` | newest known | Resource pack format to read the pack's overlays for. Also picks the vanilla version. |
| `--version <v>` | version of `--format`, else latest release | Vanilla Minecraft version, for example `1.21.11`. |
| `--name <name>` | `Portal Pack` | Pack name. The archive is its lower-case form with `_` for spaces. |
| `--size <px>` | `128` | Inventory icon size for 3D items, 16 to 1024. |
| `--vanilla <item>` | none | Vanilla item for every item outside the `minecraft` namespace. |
| `--map <id>=<item>` | none | Vanilla item for one item, for example `example:ruby=diamond`. Repeatable. Wins over `--vanilla`. |
| `--exclude <ns,ns>` | `modelengine` | Namespaces to leave out. Replaces the default; `none` keeps everything. Repeatable. |
| `--no-fonts` | | Do not convert fonts. |
| `--no-remap` | | Convert only the glyphs that can stay at their own character. |
| `--font-scaling <mode>` | `pixel` | `pixel`, `smooth` or `sharp`. See [Emoji and fonts](../content/fonts.md#sharp-textures). |
| `--font-max-sheet <px>` | `1024` | Largest glyph sheet side. |

Items outside the `minecraft` namespace are skipped unless `--vanilla` or `--map` gives them a vanilla item.

## Output

```text
output_test/convert/
├── portal_pack.mcpack   # for Geyser's packs/
├── items_mapping.json   # for Geyser's custom_mappings/
├── font_remap.json      # when fonts were moved (needs the plugin)
├── font_test.txt        # tellraw commands to see the moved glyphs in a Bedrock world
├── diagnostics.txt      # every message
└── pack/                # the unpacked Bedrock pack
```

The console shows a summary (the numbers depend on the pack):

```text
pack      my_pack.zip (reading overlays for format 75)
vanilla   1.21.11
found     30 item definitions, 2 vanilla items with overrides
built     30 items
converted 30 items, 61 variants (0 items and 2 variants skipped), 412 files in 5321 ms
mcpack    output_test/convert/portal_pack.mcpack (812 KB)
mapping   output_test/convert/items_mapping.json
check     every geometry, texture, animation and render controller exists
in game   copy the .mcpack to Geyser's packs folder and items_mapping.json to its custom_mappings folder, then restart Geyser
messages  0 errors, 14 warnings, 3 infos, all in .../output_test/convert/diagnostics.txt
```

It also lists the first 25 warnings, and the files whose path inside the pack is longer than 100 characters
(those can fail on Windows Bedrock clients).

The exit code is `1` when the pack cannot be read or the check fails.
