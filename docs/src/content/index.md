---
title: Content
icon: lucide/layers
---

# Content

What Portal converts today, and how far:

| | Content | Status | |
|---|---|---|---|
| :lucide-sword: | [Items](items/index.md) | :lucide-circle-check:{ .ok } Supported | 1.21.4+ item definitions and `custom_model_data` overrides; 3D models, sprites, animated textures, using and charging states. |
| :lucide-armchair: | [Display entities](../plugin/displays.md) | :lucide-circle-alert:{ .partial } Partly | Portal-Geyser renders item and block displays, including furniture and custom tridents. |
| :lucide-bug: | [Custom entities](custom-entities.md) | :lucide-circle-alert:{ .partial } Partly | ModelEngine and BetterModel mobs from `.bbmodel` files, with animation, tint and bone visibility. Requires Portal on Paper and Portal-Geyser. |
| :lucide-smile: | [Fonts & Emoji](fonts.md) | :lucide-circle-check:{ .ok } Supported | Bitmap fonts become Bedrock glyph sheets. Moved glyphs need the [plugin](../plugin/index.md) to show. |
| :lucide-palette: | [HEX colours & Vietnamese](hex.md) | :lucide-circle-alert:{ .partial } Partly | Server-side gradients and Vietnamese accents. Available colours depend on free font pages. Requires Portal-Geyser on Geyser-Spigot. |
| :lucide-message-square: | [Item tooltips](tooltips.md) | :lucide-circle-alert:{ .partial } Partly | Custom default and per-item frames. Named styles need the Paper plugin. |
| :lucide-volume-2: | [Sounds](sounds.md) | :lucide-circle-check:{ .ok } Supported | New sounds and replaced vanilla sounds, with their audio files. |
| :lucide-languages: | [Languages](languages.md) | :lucide-circle-check:{ .ok } Supported | `lang/*.json` files become Geyser Java locale overrides (`locales/overrides/`) and Bedrock `texts/*.lang` files, with remapped font glyphs applied. |
| :lucide-image: | [Inventory icons](items/icons.md) | :lucide-circle-check:{ .ok } Supported | 3D items are drawn like a Java inventory slot. Supports constant and dye tints. |
| :lucide-panels-top-left: | [GUI](fonts.md#chest-backgrounds) | :lucide-circle-alert:{ .partial } Partly | Configured bitmap characters select Classic chest backgrounds for 1–6 rows. |
| :lucide-box: | [Blocks](blocks.md) | :lucide-circle-alert:{ .partial } Partly | Block states the pack shows differently from vanilla become Geyser custom blocks with culling, tint and animated textures. Multipart models can rotate each part independently. For random model choices, Portal uses the first model. |
| :lucide-mountain-snow: | [Biomes](biomes.md) | :lucide-circle-check:{ .ok } Supported | Custom `256 × 256` grass, foliage and dry foliage colormaps. Geyser converts custom worldgen biomes itself. |
| :lucide-shield: | [Armor](items/armor.md) | :lucide-circle-alert:{ .partial } Partly | Supports player armor, wolf armor, armor for horses and zombie horses, llama carpets and dyeable layers. [Elytra wings](items/armor.md#elytra) require Portal-Geyser. [Armor trims](items/armor.md#armor-trims) support palette icons and native Bedrock rendering where available. |
| :lucide-sparkles: | Shaders | :lucide-circle-x:{ .no } Not yet | |

## The pipeline

```mermaid
flowchart TD
    A[Open the pack<br/>zip, folder or link] --> V[Pick the Minecraft version<br/>pack_format of pack.mcmeta, or --version]
    V --> O[Apply the overlays<br/>for that format]
    O --> B[Vanilla assets<br/>from Mojang, cached]
    B --> CC[Read the content config<br/>--config, else portal.json of the pack]
    CC --> P[Provider config and pack folders<br/>ItemsAdder / Nexo / Datapack, below the user config]
    P --> C[Scan items<br/>1.21.4+ definitions and custom_model_data overrides]
    C --> D[Build variants<br/>Geyser predicates, using / charging states]
    D --> E[Leave out items<br/>items.modern and items.legacy]
    E --> F[Pick the vanilla item of each item<br/>base_item, items.base_item, paper]
    F --> G[Write the Bedrock pack<br/>geometry, textures, attachables, armor, icons, fonts, tooltips, sounds]
    B --> K[Compare block states<br/>with vanilla]
    K --> G
    G --> H[.mcpack, items_mapping.json, blocks_mapping.json, locales/*.json, font_remap.json]
```

Every lookup of a model or texture tries the pack first and vanilla second, like the game.

For the full technical reference, including every deliberate difference from the older Furnace converter,
see [`docs/conversion.md`](https://github.com/PortalMCTool/Portal/blob/main/docs/conversion.md) in the [Portal repository](https://github.com/PortalMCTool/Portal).
