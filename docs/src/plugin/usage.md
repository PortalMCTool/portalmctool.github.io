---
title: Usage
icon: lucide/terminal
---

# Usage

On Paper, `/portal` and `/pt` require `portal.admin` (operators have it by default).
Either command alone shows status. You can mix long and short names, for example `/portal e meg`
or `/pt entity bettermodel`. [Geyser commands](#portalgeyser-status) have separate permissions.

| Command | Short form | What it does |
|---|---|---|
| `/portal convert [pack] [options]` | `/pt c ia` for ItemsAdder | Converts a Java resource pack in the background. |
| `/portal entity modelengine` | `/pt e meg` | Builds the ModelEngine pack. |
| `/portal entity bettermodel` | `/pt e bm` | Builds the BetterModel pack. |
| `/portal export <pack> [options]` | `/pt ex pack.zip` | Saves an editor project in `plugins/Portal/export/pack.portal`. |
| `/portal reload` | `/pt r` or `/pt rl` | Rereads settings, model catalogs and the font remap. |
| `/portal status` | `/pt s` or `/pt st` | Shows conversion progress, the last result and the current settings. |

## `/portal convert`

```text
/portal convert [pack link, path or provider] [--providers <list|none>] [--config <name>] [--version <minecraft version>]
```

Choose one resource pack. You can read item and block settings from several plugins during the same run.

`<pack>` (optional)
:   One of:

    - an `https://` link to a zip. Dropbox and Google Drive share links are turned into direct
      downloads; the link must work without signing in. Plain `http://` is refused.
    - a ZIP or folder relative to the server root (the Java working directory), or an absolute path.
    - a provider: `ia` or `itemsadder` for ItemsAdder, `nexo` for Nexo. See [Providers](#providers).

    Left out, `convert.source` in `config.yml` decides. A path cannot contain spaces.

`--providers <list|none>`
:   Give the plugins in priority order, separated by commas without spaces. For example,
    `--providers ia,nexo` reads ItemsAdder first and Nexo second. This replaces the top-level `providers` list
    for one run. Use `--providers none` to ignore all provider metadata. See [Providers](#providers).

`--config <name>`
:   Use `plugins/Portal/content_configs/<name>.json` as the [content config](../content/config.md) instead of
    the `portal.json` inside the pack. Without it the pack's own `portal.json` is used, and without that
    nothing is left out and no item is mapped by a config.

`--version <minecraft version>`
:   The Minecraft version to convert for, for example `1.21.4`. It decides the vanilla models and textures and
    which overlays of the pack are read. Default: the version of the `pack_format` in the pack's
    `pack.mcmeta`. The server's own version is not used, so a server with ViaVersion converts for the pack.

Options can come in any order, before or after the pack, as `--option value` or `--option=value`. Each may be
given once. Tab completion offers options, provider names, files in `content_configs/` and Minecraft versions.

### Examples

```text
/portal convert pack.zip
/portal convert https://www.dropbox.com/s/abc123/pack.zip?dl=0 --config server
/portal convert packs/server --version 1.21.4
/portal convert ia --config server
/portal convert ia --providers ia,nexo
/portal convert ia --providers ia,datapack
/portal convert plugins/ItemsAdder/output/generated.zip --providers ia
/portal convert packs/merged.zip --providers nexo,ia
/portal convert nexo --providers none
/portal convert --config server
```

### Providers

The **source** supplies the assets. **Providers** supply settings such as base items, equipment,
projectile displays and block light. If your server uses assets from both plugins, choose a pack that
already contains those assets. Portal reads one pack per run.

| Command with default settings | Pack | Metadata in priority order |
|---|---|---|
| `/portal convert ia` | ItemsAdder | ItemsAdder |
| `/portal convert pack.zip` | `pack.zip` | None |
| `/portal convert ia --providers nexo` | ItemsAdder | Nexo |
| `/portal convert pack.zip --providers ia,nexo` | `pack.zip` | ItemsAdder, then Nexo |
| `/portal convert pack.zip --providers datapack` | `pack.zip` | Datapack item metadata |

Use `ia` or `itemsadder` for ItemsAdder, `nexo` for Nexo and `dp` or `datapack` for
[datapack folders and ZIPs](configuration.md#datapacks). The first occurrence of each provider
sets its priority. A matching [content config](../content/config.md#provider-configs) entry takes
priority over all providers. When providers give different settings for the same key, Portal reports the
conflict in `diagnostics.txt` or `export-diagnostics.txt`.

With `ia` or `nexo` as the source, Portal [finds the generated pack](configuration.md#convert)
in that plugin's data folder. Only an ItemsAdder **source** adds fallback assets from
`contents/*/resourcepack`. Those folders remain available with `--providers none`.
Passing the ZIP path directly with `--providers ia` reads ItemsAdder metadata and uses only the ZIP's assets.

`datapack` can only appear in the provider list or `--providers`. It keeps the configured `folders`
and `excludes` when you change provider order. If a selected plugin or datapack path is missing,
Portal warns and continues with the others. The source pack itself must be available.

### What happens

The conversion runs on its own thread; the server keeps running. Only one runs at a time: a second
`/portal convert` answers "A conversion is already running."

1. The pack is found, or downloaded to `plugins/Portal/download/pack.zip`. A provider name is turned into
   its pack first (see [Providers](#providers)).
2. The Minecraft version is chosen: `--version`, else the pack's `pack_format`, else the latest release (with
   a warning).
3. The vanilla assets of that version are read from `cache/`, or downloaded once from Mojang.
4. Portal reads the selected `--config` file or the pack's `portal.json`, then uses the selected providers
   as fallbacks in order.
5. Portal converts items, blocks, fonts, [tooltips](../content/tooltips.md), languages and sounds into `plugins/Portal/output/`, replacing the previous result.
6. Portal writes the `.mcpack` and any mappings. With `geyser.install` enabled and a known Geyser folder,
   Portal also installs these files. See [Geyser file locations](geyser.md#what-portal-copies).
7. After a successful install, glyph changes and named tooltip markers are saved to `plugins/Portal/font_remap.json` and
   applied to Bedrock players. With automatic installation disabled, this happens when the conversion
   succeeds.

This example shows the chat messages for an automatic Geyser install.

```text
[Portal] Start conversion...
[Portal] Conversion complete in 8.4 s
[Portal] 30 items, 61 variants | 12 glyphs | 24 sound events
[Portal] Optimized: 12.00 MiB → 9.00 MiB (-25.0% unpacked)
[Portal] Removed 7 duplicate textures | 360 files
[Portal] Final pack size: 3.25 MiB
[Portal] Auto installed pack and mapping in plugins/Geyser-Spigot. Restart Geyser and reconnect.
[Portal] Portal displays require the matching Portal-Geyser JAR. Restart Geyser and reconnect.
[Portal] Check more detail in plugins/Portal/output/diagnostics.txt
```

With the [optimizer](configuration.md#optimizer) enabled, the percentage compares unpacked sizes.
The final pack size is the compressed download. See the **Pack Optimizer** section in `diagnostics.txt`
for the full breakdown.

When automatic installation is disabled, the report gives the output folder and names the files to copy.
The complete log in `diagnostics.txt` includes the Minecraft version, content config, exclusions,
warnings and errors. See [Reading diagnostics](../manual/diagnostics.md).

!!! important "Geyser does not reload by itself"

    Restart the host running Geyser and reconnect after installing the converted files.
    For [display overrides](displays.md#override-an-item-pose) alone, run `/portalgeyser reload`.

### When the command is refused

| Message | Cause |
|---|---|
| `No pack to convert: name one in the command or set convert.source in config.yml` | No pack was given and `convert.source` is blank. |
| `More than one pack was given` | Two arguments without `--`, often a path with a space. |
| `Unknown option '--x'` | Use `--providers`, `--config` or `--version`. |
| `Unknown content provider` | Check for an unknown name or an empty entry. Use `none` on its own. |
| `--config was given twice` / `--config needs a value` | Each option takes exactly one value. |
| `The ItemsAdder plugin is not installed` / `No pack of ItemsAdder was found` | Generate the pack in the plugin folder or give the pack path or URL directly. |

## `/portal entity`

Choose one engine. Portal reads local `.bbmodel` files from the [configured folders](configuration.md#custom-entity).
The command takes only the engine name. Pack paths, `--providers`, `--config` and `--version` belong
to Java pack conversions. To run both commands, wait for the first conversion to finish.
Paper reads the new models when the conversion ends. With
[`include-in-pack`](configuration.md#custom-entity) on, it keeps reading the main pack instead.

```text
/portal entity modelengine
/portal entity bettermodel
```

See [Custom entities](../content/custom-entities.md) for installation, output paths and how to check a live model.

## `/portal export`

Use a pack path, an HTTPS link or a [provider](#providers). The pack argument is required.
Relative paths start at the server root, just as they do for `/portal convert`.

```text
/portal export pack.zip
/portal export ia --config portal
/portal export nexo --version 1.21.4
/portal export packs/merged.zip --providers ia,nexo
/portal export packs/merged.zip --providers ia,datapack
```

`--config portal` selects `plugins/Portal/content_configs/portal.json` and replaces the pack's own
config. If the named file is missing, the export fails. Omit `--config` to use the pack's
`portal.json` or start with an empty config. Both `--version` and `--providers` work as they do for
[`/portal convert`](#portal-convert).

The [editor archive](../manual/command-line.md#editor-archive) and `export-diagnostics.txt` go to
`plugins/Portal/export/`. Export runs on the conversion worker, so only one export or conversion
can run at a time. It leaves the active font remap, Geyser installation and last conversion intact.
Provider settings are stored as hints alongside the catalog entries, separate from your config.

## `/portal reload`

Rereads `config.yml`, the converted model catalogs and `plugins/Portal/font_remap.json`.
It restarts text rewriting with the new settings. Changes to source models still need a conversion.

Content configs are read at each conversion, so editing a file in `content_configs/` needs no reload.

## `/portalgeyser status`

Run `/portalgeyser status` or `/ptg status` on Geyser with `portalgeyser.status`.
It shows registered models, sessions with verified packs and active model instances.
See [Check the result](../content/custom-entities.md#check-the-result) to interpret each count.

## `/portalgeyser reload`

Run this or `/ptg reload` on the Geyser host to reload [display overrides](displays.md#override-an-item-pose).
It requires `portalgeyser.reload`. Check the Geyser console for the result.
Restart Geyser and reconnect after changing the pack or extension.

## `/portal status`

```text
Portal 0.1.0-SNAPSHOT
Conversion: idle
Custom entities: enabled, separate packs
Last conversion since start: 18 items, 148 variants, 4 glyphs, 0 GUI backgrounds, 0 tooltip styles, 24 sounds, 40 block states, 0 translations, 0 biomes, 0 custom entities
Font remap: 7 characters replaced, 0 dropped, 0 tooltip styles (plugins/Portal/font_remap.json)
Text rewriting for Bedrock players: on
```

Before the first conversion since start, Portal shows the usage of `/portal convert` in place of the last result.
"Text rewriting for Bedrock players: off" means `text.rewrite` is `false` or PacketEvents was not ready; the
console says which.
