---
title: Usage
icon: lucide/terminal
---

# Usage

All commands need the permission `portal.admin` (operators have it by default). `/portal` alone is the same
as `/portal status`.

| Command | What it does |
|---|---|
| `/portal convert` | Converts the pack in the background. |
| `/portal reload` | Reads `config.yml` and `output/font_remap.json` again. Does not convert. |
| `/portal status` | Shows the pack, the excluded namespaces, whether a conversion runs, and the remap in use. |

## `/portal convert`

The conversion runs on its own thread; the server keeps running. Only one runs at a time: a second
`/portal convert` answers "A conversion is already running."

What happens:

1. The pack is found (or downloaded) from `pack.source`.
2. The vanilla assets for the Minecraft version are read from `cache/`, or downloaded once.
3. Items and fonts are converted into `plugins/Portal/output/`, replacing the previous result.
4. The `.mcpack` is written, and, when `geyser.install` is on, copied into Geyser's folders.
5. The new font remap is applied to Bedrock players at once.

The report looks like this (numbers from an ItemsAdder pack):

```text
Converted 18 items (148 variants, 0 skipped), 427 left out by convert.exclude in 12.3 s
Fonts: 4 glyphs on 1 pages, 7 characters replaced and 0 dropped for Bedrock players
Messages: 0 errors, 35 warnings, all in plugins/Portal/output/diagnostics.txt
  [WARNING] ...: ...
  ... and 30 more
Installed packs/portal_pack.mcpack and custom_mappings/portal_items.json in plugins/Geyser-Spigot; restart Geyser (or run /geyser reload) to load it
```

Up to five warnings or errors are shown in chat; all of them are in `diagnostics.txt`. See
[Reading the diagnostics](../manual/diagnostics.md).

!!! important "Geyser does not reload by itself"

    After a conversion, run `/geyser reload` or restart the server so Geyser loads the new pack and mapping.

## `/portal reload`

Reads `config.yml` again and the font remap of the last conversion, and restarts the text rewriting with
the new settings. Use it after editing the config. It does not convert: run `/portal convert` for that.

## `/portal status`

```text
Portal 0.1.0-SNAPSHOT
Pack: pack.zip
Excluded namespaces: modelengine
Conversion: idle
Last conversion since start: 18 items, 148 variants, 4 glyphs
Font remap: 7 characters replaced, 0 dropped
Text rewriting for Bedrock players: on
```

"Text rewriting: off" means `text.rewrite` is `false` or PacketEvents was not ready; the console says which.
