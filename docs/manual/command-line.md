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
[`/portal convert`](../plugin/usage.md#portal-convert), plus a few for the output.

=== "Windows (PowerShell)"

    ```powershell
    .\gradlew.bat :core:convertPack --args="my_pack.zip"
    .\gradlew.bat :core:convertPack --args="my_pack.zip --config itemsadder --vanilla-item stick --name MyPack"
    .\gradlew.bat :core:convertPack --args="https://www.dropbox.com/s/abc123/pack.zip?dl=0 --version 1.21.4"
    ```

=== "Linux / macOS"

    ```bash
    ./gradlew :core:convertPack --args="my_pack.zip"
    ./gradlew :core:convertPack --args="my_pack.zip --config itemsadder --vanilla-item stick --name MyPack"
    ./gradlew :core:convertPack --args="https://www.dropbox.com/s/abc123/pack.zip?dl=0 --version 1.21.4"
    ```

## Options

| Option | Default | What it does |
|---|---|---|
| `<pack>` | required | A zip, a folder or an `https://` link (Dropbox and Google Drive share links work; it is saved in `<out>/download/`). `--pack <pack>` also works. |
| `--config <name\|path>` | the pack's `portal.json` | The [content config](../content/config.md): `content_configs/<name>.json` in the repository root, or a file path. Replaces the pack's `portal.json`; without either nothing is excluded or mapped. |
| `--vanilla-item <item>` | `paper` | Vanilla item of every item that has none. `--vanilla` is the old name. |
| `--version <v>` | from `pack_format` | Minecraft version, for example `1.21.4`: vanilla assets and overlays. |
| `--format <n>` | from `pack_format` | Resource pack format to read the overlays for; also picks the version. `--version` wins over it. |
| `--out <dir>` | `output_test/convert` | Where the result goes. The previous pack and mapping there are replaced. |
| `--cache <dir>` | `build/vanilla-cache` | Where vanilla assets are kept. |
| `--name <name>` | `Portal Pack` | Pack name. The archive is its lower-case form with `_` for spaces. |
| `--size <px>` | `128` | Inventory icon size for 3D items, 16 to 1024. |
| `--no-fonts` | | Do not convert fonts. |
| `--no-remap` | | Convert only the glyphs that can stay at their own character. |
| `--font-scaling <mode>` | `pixel` | `pixel`, `smooth` or `sharp`. See [Fonts & Emoji](../content/fonts.md#sharp-textures). |
| `--font-max-sheet <px>` | `1024` | Largest glyph sheet side. |
| `--no-sounds` | | Do not convert sounds. See [Sounds](../content/sounds.md). |

By default the Minecraft version is the one of the `pack_format` in the pack's `pack.mcmeta`, and the overlays
are read for that format. A pack that declares no known format uses the latest release, with a warning.

Mapping and exclusion are set in a content config (`items.map.<id>.vanilla_item` and `items.exclude`), not on
the command line.

## Output

```text
output_test/convert/
├── portal_pack.mcpack   # for Geyser's packs/
├── items_mapping.json   # for Geyser's custom_mappings/
├── font_remap.json      # when fonts were moved (needs the plugin)
├── font_test.txt        # tellraw commands to see the moved glyphs in a Bedrock world
├── sound_test.txt       # playsound commands to hear the converted sounds (when the pack has sounds)
├── diagnostics.txt      # every message
└── pack/                # the unpacked Bedrock pack
```

The console shows a summary; the numbers below are an example and depend on the pack:

```text
pack      my_pack.zip (reading overlays for format 75)
vanilla   1.21.11 [1.21.11 (pack_format 75 of pack.mcmeta)]
config    portal.json of the pack; excludes modelengine
found     30 item definitions, 2 vanilla items with overrides
excluded  modelengine (212 definitions, 212 variants); items.exclude of portal.json changes this
built     30 items
converted 30 items, 61 variants (0 items and 2 variants skipped), 412 files in 5321 ms
sounds    24 definitions, 31 audio files (2.3 MB), names from GeyserMC/mappings@6e7d6c5573
try       output_test/convert/sound_test.txt
mcpack    output_test/convert/portal_pack.mcpack (812 KB)
mapping   output_test/convert/items_mapping.json
check     every geometry, texture, animation and render controller exists
in game   copy the .mcpack to Geyser's packs folder and items_mapping.json to its custom_mappings folder, then restart Geyser
messages  0 errors, 14 warnings, 3 infos, all in .../output_test/convert/diagnostics.txt
```

It also lists the first 25 warnings, and the files whose path inside the pack is longer than 100 characters
(those can fail on Windows Bedrock clients).

The `sounds` line says which copy of Geyser's sound table named the sounds (see
[Sounds](../content/sounds.md#how-a-sound-reaches-a-bedrock-player)). `sound_test.txt` has, for each sound
(up to 100), a `/playsound` command to run in a Bedrock world with the pack and one to run on a server with
Geyser. See [Trying it](../content/sounds.md#trying-it).

The exit code is `1` when the pack, the content config or an option cannot be used, or the check fails.
