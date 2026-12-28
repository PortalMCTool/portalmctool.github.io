---
title: Manual convert
icon: lucide/wrench
---

# Manual convert

You can convert a pack without installing the plugin, on your computer or on GitHub Actions, and copy the
result to Geyser yourself.

!!! warning "Some features only work with the plugin"

    A manual conversion only produces files. It cannot change what the server sends, so:

    - **Fonts and emoji still need the plugin.** Glyphs that Bedrock cannot show at their own character are
      moved to other characters (`font_remap.json`). Only the plugin, running on the server, swaps those
      characters in the text sent to Bedrock players. Without it they see Bedrock's own symbols instead of
      your emoji.
    - **Named [item tooltips](../content/tooltips.md) need Portal on Paper.** Install the matching
      `font_remap.json` on Paper to let the plugin tag outgoing items with their style.
    - **[Custom entities](../content/custom-entities.md) need both Portal and Portal-Geyser.** Paper
      reads the live engine state and Geyser shows the model to each Bedrock viewer.
    - **Nothing is installed or reloaded for you.** Copy the files into Geyser and reload it after every
      conversion.
    - **No automatic re-conversion** when the pack changes.
    - **Provider hooks are plugin-only.** The plugin can read ItemsAdder, Nexo and datapack metadata
      and the pack folders of ItemsAdder. For a manual conversion, name the pack itself and give
      items outside the `minecraft` namespace a vanilla item in a [content config](../content/config.md)
      (`base_item`).

## Plugin or manual

| | Plugin | Manual |
|---|:---:|:---:|
| Items, models, textures, icons | :lucide-circle-check:{ .ok } | :lucide-circle-check:{ .ok } |
| [Live ModelEngine and BetterModel entities](../content/custom-entities.md) | :lucide-circle-check:{ .ok } with Portal-Geyser | :lucide-circle-x:{ .no } |
| Glyphs that keep their character (`U+E200`–`U+F8FF` in the default font) | :lucide-circle-check:{ .ok } | :lucide-circle-check:{ .ok } |
| Moved glyphs (other fonts, other characters) | :lucide-circle-check:{ .ok } | :lucide-circle-x:{ .no } needs the plugin |
| [HEX colours & Vietnamese](../content/hex.md) | :lucide-circle-check:{ .ok } with Portal-Geyser on Geyser-Spigot | CLI builds the sheets with `--font-hex`. Live text requires the plugins. |
| [Sounds](../content/sounds.md) | :lucide-circle-check:{ .ok } | :lucide-circle-check:{ .ok } |
| [Blocks](../content/blocks.md) | :lucide-circle-check:{ .ok } | :lucide-circle-check:{ .ok } |
| Install into Geyser | :lucide-circle-check:{ .ok } | :lucide-circle-x:{ .no } copy by hand |
| Download the pack from a link | :lucide-circle-check:{ .ok } | :lucide-circle-check:{ .ok } |
| [Content config](../content/config.md) (`portal.json`) | :lucide-circle-check:{ .ok } | :lucide-circle-check:{ .ok } |
| Metadata providers (ItemsAdder, Nexo, datapack) | :lucide-circle-check:{ .ok } | :lucide-circle-x:{ .no } |
| Needs | A Paper server | JDK 25, or a GitHub account |

## Two ways

| | [:lucide-square-terminal: Command line](command-line.md) | [:simple-githubactions: GitHub Actions](github-actions.md) |
|---|---|---|
| Needs | JDK 25 and a checkout of [Portal](https://github.com/PortalMCTool/Portal) | A GitHub account and a [fork of Portal](https://github.com/PortalMCTool/Portal/fork) |
| Input | A zip, a folder or a link | A direct link to a zip (and to a content config) |
| Output | `output_test/convert/` | The artifact `bedrock-pack` of the run |
| Extra checks | Checks that every file the pack refers to exists | Same |

Both give you:

- `<pack name>.mcpack`: copy it to Geyser's `packs/` folder.
- `items_mapping.json`: copy it to Geyser's `custom_mappings/` folder.
- `blocks_mapping.json` (when the pack has [custom blocks](../content/blocks.md)): copy it to Geyser's
  `custom_mappings/` folder too.
- `diagnostics.txt`: every message. See [Reading diagnostics](diagnostics.md).

For [item and block displays](../plugin/displays.md), install Portal-Geyser on the host serving the
pack and require resource packs. Restart Geyser and reconnect.
