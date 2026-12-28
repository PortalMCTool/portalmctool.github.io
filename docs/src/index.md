---
title: Getting started
icon: lucide/rocket
---

# Portal

Portal turns a **Minecraft Java Edition resource pack** into what **Bedrock players** need on a
[Geyser](https://geysermc.org) server: a Bedrock resource pack, Geyser item and block mappings, and the emoji,
custom fonts, [item tooltips](content/tooltips.md) and sounds of the pack.

```mermaid
flowchart LR
    A[Java resource pack<br/>.zip, folder or link] --> B[Portal]
    B --> C[.mcpack<br/>Bedrock resource pack]
    B --> D[items_mapping.json, blocks_mapping.json<br/>Geyser custom items and blocks]
    B --> E[font_remap.json<br/>glyphs and tooltip markers]
    C --> G[Geyser packs/]
    D --> H[Geyser custom_mappings/]
    E --> P[Portal rewrites text<br/>for Bedrock players]
```

## What it converts

- **Custom items**: 1.21.4+ item definitions and older `custom_model_data` overrides, with 3D models,
  animated textures and inventory icons drawn like a Java inventory slot.
- **Emoji and fonts**: the bitmap glyphs of every font become Bedrock glyph sheets, and the plugin swaps the
  characters Bedrock players receive so they show the right picture.
- **[HEX colours and Vietnamese text](content/hex.md)** let servers show gradients and accented
  letters in chat, titles and other messages with Portal-Geyser on Geyser-Spigot.
- **Sounds**: new sounds and changed vanilla sounds of the pack's `sounds.json`, with their audio files.
- **Languages**: `lang/*.json` files become Geyser Java locale overrides (`locales/overrides/`) and Bedrock `texts/*.lang` files, with remapped font glyphs applied.
- **[Display entities](plugin/displays.md)** let Bedrock players see furniture, floating items and display
  blocks through Portal-Geyser.
- **[Custom entities](content/custom-entities.md)** bring ModelEngine and BetterModel mobs to Bedrock
  with geometry, textures and animations from Blockbench files.
- **Custom blocks**: the note block, tripwire, mushroom and other block states a pack shows differently from
  vanilla become Geyser custom blocks.

Armor appears on the body when its equipment is configured. [Custom elytra wings](content/items/armor.md#elytra)
require Portal-Geyser. GUI and armor trims have partial support. See [Content](content/index.md) for the full list.

[:fontawesome-brands-github: Source code](https://github.com/PortalMCTool/Portal){ .md-button }
[:lucide-download: Releases](https://github.com/PortalMCTool/Portal/releases){ .md-button }
[:fontawesome-brands-discord: Discord](https://discord.gg/jMHvPAZstD){ .md-button }

## Choose your way

<div class="grid cards" markdown>

-   :lucide-plug:{ .lg .middle } **Plugin** (recommended)

    ---

    Install Portal on your Paper server. It converts the pack, installs it into Geyser and rewrites text so
    emoji and fonts work.

    [:lucide-arrow-right: Install the plugin](plugin/index.md)

-   :lucide-wrench:{ .lg .middle } **Manual convert**

    ---

    Convert a pack on your computer or on GitHub Actions, then copy the files to Geyser yourself. Fonts and
    emoji still need the plugin.

    [:lucide-arrow-right: Convert by hand](manual/index.md)

-   :lucide-layers:{ .lg .middle } **Content**

    ---

    What is converted, how items, fonts, sounds and icons map from Java to Bedrock, and why they can look
    different.

    [:lucide-arrow-right: See what converts](content/index.md)

-   :lucide-code:{ .lg .middle } **Developer**

    ---

    Modules, the converter as a library, building and testing.

    [:lucide-arrow-right: Build on Portal](developer/index.md)

</div>

## Quick start with the plugin

1. Put `Portal-<version>.jar` and the PacketEvents plugin jar in `plugins/`, next to Geyser-Spigot or
   Floodgate, and start the server once.
2. Save `pack.zip` in the server root (the directory you start Java from), or use a direct link to it.
3. Run `/portal convert pack.zip`. Add `--config <name>` to use a [content config](content/config.md).
4. For [display entities](plugin/displays.md) or [custom entities](content/custom-entities.md), install
   the matching extension on the Geyser host. For custom entities, add `-p meg` for ModelEngine or
   `-p bm` for BetterModel to the command. Restart Geyser and reconnect.

!!! warning "Early software"

    Portal checks the generated files for missing references. Test your own pack on the Bedrock
    devices you support before switching a live server. See [Limitations](limitations.md).
