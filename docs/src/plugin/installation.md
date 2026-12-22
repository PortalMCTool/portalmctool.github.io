---
title: Installation
icon: lucide/download
---

# Installation

## Requirements

| What | Version | Notes |
|---|---|---|
| Server | Paper / Folia 1.21.x | Built against Paper 1.21.11 and tried there. Folia is supported via Paper's region schedulers (not yet tested on a live Folia server). |
| Java | 21 or newer | The jar is compiled for Java 21. |
| [PacketEvents](https://github.com/retrooper/packetevents/releases) | 2.14.0 | **Required.** Install the plugin jar for Spigot/Paper from its GitHub releases. |
| Geyser-Spigot and/or Floodgate | any recent | Optional, but without one of them nobody counts as a Bedrock player and no text is rewritten. |

!!! note "Which PacketEvents jar"

    Use the plugin jar from the PacketEvents GitHub releases. The `packetevents-spigot` artifact on the
    CodeMC Maven repository is a thin library jar without the API and does not load as a plugin.

Portal must run on the server where Geyser-Spigot or Floodgate knows the players (a Paper or Folia backend). It does
not run on a proxy such as Velocity or BungeeCord.

The first conversion downloads the vanilla Minecraft client jar from Mojang to read vanilla models and
textures, so the server needs internet access once per Minecraft version (it is cached afterwards). The
version follows the pack's `pack_format`, not the server's, so the server may run any Paper 1.21.x (with or
without ViaVersion).

## Get the jar

Download `Portal-<version>.jar` from the [releases of the Portal repository](https://github.com/PortalMCTool/Portal/releases).

The build also produces `portal-plugin-paper-<version>.jar`: that one is **not** the plugin, do not
put it in `plugins/`.

To build it yourself, see [Building and testing](../developer/building.md):

```powershell
.\gradlew.bat :plugin-paper:shadowJar
# plugin-paper/build/libs/Portal-<version>.jar
```

## Install

1. Put `Portal-<version>.jar` and the PacketEvents jar in `plugins/`.
2. Start the server. Portal creates `plugins/Portal/config.yml` and the empty folder
   `plugins/Portal/content_configs/`.
3. Run `/portal convert <pack>` with a link or a path (see [Usage](usage.md)), or `/portal convert` when
   `convert.source` is set.

## Geyser extension

Portal-Geyser renders [item and block displays](displays.md) and
[ModelEngine and BetterModel entities](../content/custom-entities.md). It also synchronizes custom crossbow
charge times and selects [custom elytra wings](../content/items/armor.md#elytra) for each player.

!!! warning "Use one display renderer"

    Portal-Geyser disables itself if GeyserDisplayEntity is installed on the same instance.

Download `Portal-Geyser-<version>.jar` from the same [release](https://github.com/PortalMCTool/Portal/releases)
as the Paper plugin. For a development build, open a successful
[Plugin workflow run](https://github.com/PortalMCTool/Portal/actions/workflows/plugin.yml) and extract the JAR
from the `portal-geyser` artifact. The matching Paper plugin is in `portal-plugin`.

To build locally, use JDK 25. The build uses Geyser 2.12.1-SNAPSHOT.

```powershell
.\gradlew.bat :extension-geyser:jar
# extension-geyser/build/libs/Portal-Geyser-<version>.jar
```

Put the extension JAR in the `extensions/` directory of the Geyser instance that serves Bedrock players,
including when Geyser runs on Velocity, BungeeCord or standalone. For displays and custom entities, require resource packs
in Geyser's [gameplay settings](displays.md#install-on-a-new-server).
For animated models, follow [Convert your first model](../content/custom-entities.md#convert-your-first-model).
For item and block displays, convert the pack again, install the new pack and mapping in Geyser, then
restart Geyser to load the extension. Crossbow pull stages use the vanilla 25-tick duration when the
extension is absent.

## Files Portal creates

```text
plugins/Portal/
├── config.yml
├── font_remap.json         # the remap in use (when the last conversion made one)
├── managed_locales.json    # translation keys Portal manages in Geyser's locales/overrides/
├── content_configs/        # your content configs: <name>.json, used with --config <name>
├── output-entity/          # separate packs from /portal entity
│   ├── modelengine/        # .mcpack, diagnostics.txt and pack/ for ModelEngine
│   └── bettermodel/        # .mcpack, diagnostics.txt and pack/ for BetterModel
├── output/                 # the result of the last Java pack conversion
│   ├── <pack name>.mcpack  # the Bedrock resource pack
│   ├── items_mapping.json  # the Geyser item mapping (when the pack has items)
│   ├── blocks_mapping.json # the Geyser block mapping (when the pack has custom blocks)
│   ├── locales/            # Geyser <locale>.json overrides (when the pack has lang files)
│   ├── font_remap.json     # a copy of the remap, to carry to another server
│   ├── diagnostics.txt     # every message of the conversion
│   └── pack/               # the unpacked Bedrock pack
├── cache/                  # vanilla assets, one <version>.v2.zip per Minecraft version
├── metrics.json            # last input size bucket and format when bStats is enabled
└── download/pack.zip       # the last pack downloaded from a link
```

The `.mcpack` is named after `convert.name` in lower case, with `_` for spaces and other characters:
`Portal Pack` gives `portal_pack.mcpack`.

## Metrics

The Paper plugin uses [bStats](https://bstats.org/docs/server-owners). Alongside the standard server
and plugin statistics, Portal reports two values from the last successful Java resource pack conversion.

- **Input pack size** groups the ZIP size (including downloaded ZIPs) or the total size of indexed files
  in the input folder into MiB ranges. Extra provider folders are excluded.
- **Pack format** uses the highest known major format declared in `pack.mcmeta`, or `Unknown` when
  no known format matches. The command's `--version` option does not change this value.

Portal caches these two values in `plugins/Portal/metrics.json` across restarts. Separate entity
conversions with `/portal entity`, failed conversions and editor exports leave them unchanged.
Neither chart includes pack names, URLs, paths or file contents.

To disable bStats for all plugins using its shared configuration, set `enabled: false` in
`plugins/bStats/config.yml` and restart the server.
