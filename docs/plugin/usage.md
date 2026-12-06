---
title: Usage
icon: lucide/terminal
---

# Usage

All commands need the permission `portal.admin` (operators have it by default). `/portal` alone is the same
as `/portal status`.

| Command | What it does |
|---|---|
| `/portal convert <pack> [options]` | Converts a pack in the background. |
| `/portal reload` | Reads `config.yml` and `output/font_remap.json` again. Does not convert. |
| `/portal status` | Shows whether a conversion runs, the last result and the font remap in use. |

## `/portal convert`

```text
/portal convert <pack> [--config <name>] [--vanilla-item <item>] [--version <minecraft version>]
```

Everything that can change from one conversion to the next is given here, not kept in `config.yml`.

`<pack>` (required)
:   An `https://` link to a zip, or a zip or folder relative to `plugins/Portal/`. Dropbox and Google Drive
    share links are turned into direct downloads; the link must work without signing in. Plain `http://` is
    refused. A path cannot contain spaces.

`--config <name>`
:   Use `plugins/Portal/content_configs/<name>.json` as the [content config](../content/config.md) instead of
    the `portal.json` inside the pack. Without it the pack's own `portal.json` is used, and without that
    nothing is left out and no item is mapped by a config.

`--vanilla-item <item>`
:   The vanilla item of every item that has none (items outside the `minecraft` namespace that the content
    config does not name). It must be a vanilla item of the version used, otherwise the conversion does not
    start. Default: `convert.vanilla-item` in `config.yml`, else `paper`.

`--version <minecraft version>`
:   The Minecraft version to convert for, for example `1.21.4`. It decides the vanilla models and textures and
    which overlays of the pack are read. Default: the version of the `pack_format` in the pack's
    `pack.mcmeta`. The server's own version is not used, so a server with ViaVersion converts for the pack.

Options can come in any order, before or after the pack, as `--option value` or `--option=value`. Each may be
given once. Tab completion offers the options, the files in `content_configs/`, vanilla item names and the known
Minecraft versions.

### Examples

```text
/portal convert pack.zip
/portal convert https://www.dropbox.com/s/abc123/pack.zip?dl=0 --config itemsadder
/portal convert packs/server --vanilla-item stick --version 1.21.4
/portal convert --config=nexo pack.zip
```

### What happens

The conversion runs on its own thread; the server keeps running. Only one runs at a time: a second
`/portal convert` answers "A conversion is already running."

1. The pack is found, or downloaded to `plugins/Portal/download/pack.zip`.
2. The Minecraft version is chosen: `--version`, else the pack's `pack_format`, else the latest release (with
   a warning).
3. The vanilla assets of that version are read from `cache/`, or downloaded once from Mojang.
4. The content config is read: `--config`, else the pack's `portal.json`, else none.
5. Items, fonts and sounds are converted into `plugins/Portal/output/`, replacing the previous result.
6. The `.mcpack` is written and, when `geyser.install` is on, copied into Geyser's folders.
7. The new font remap is applied to Bedrock players at once.

The report looks like this (an example pack, with `modelengine` in `items.exclude` of its content config):

```text
Converted 30 items (61 variants, 0 skipped), 212 left out by items.exclude of the content config in 8.4 s
Minecraft 1.21.4 (pack_format 46 of pack.mcmeta); content config example
Fonts: 12 glyphs on 1 pages, 19 characters replaced and 0 dropped for Bedrock players
Sounds: 24 definitions, 31 audio files (2.3 MB)
Player animations: the pack replaces the player's animation controllers for the bow, crossbow and shield (convert.player-animations)
Messages: 0 errors, 35 warnings, all in plugins/Portal/output/diagnostics.txt
  [WARNING] ...: ...
  ... and 30 more
Installed packs/portal_pack.mcpack and custom_mappings/portal_items.json in plugins/Geyser-Spigot; restart Geyser (or run /geyser reload) to load it
```

The second line says which version was used and why (`pack_format ... of pack.mcmeta`, `chosen` for
`--version`, or `pack.mcmeta has no known pack_format`), and which content config: a name, `the portal.json
of the pack`, or `no content config: nothing is left out or mapped`.

Up to five warnings or errors are shown in chat; all of them are in `diagnostics.txt`. See
[Reading diagnostics](../manual/diagnostics.md).

!!! important "Geyser does not reload by itself"

    After a conversion, run `/geyser reload` or restart the server so Geyser loads the new pack and mapping.

### When the command is refused

| Message | Cause |
|---|---|
| `Say which pack to convert: ...` | No pack was given. |
| `More than one pack was given` | Two arguments without `--`, often a path with a space. |
| `Unknown option '--x'` | Only `--config`, `--vanilla-item` and `--version` exist. |
| `--config was given twice` / `--config needs a value` | Each option takes exactly one value. |

Each of these is followed by the usage line.

## `/portal reload`

Reads `config.yml` again and the font remap of the last conversion, and restarts the text rewriting with
the new settings. Use it after editing `config.yml`. It does not convert.

Content configs are read at each conversion, so editing a file in `content_configs/` needs no reload.

## `/portal status`

```text
Portal 0.1.0-SNAPSHOT
Conversion: idle
Last conversion since start: 18 items, 148 variants, 4 glyphs, 24 sounds
Font remap: 7 characters replaced, 0 dropped
Text rewriting for Bedrock players: on
```

Before the first conversion since start, the third line shows the usage of `/portal convert` instead.
"Text rewriting for Bedrock players: off" means `text.rewrite` is `false` or PacketEvents was not ready; the console says which.
