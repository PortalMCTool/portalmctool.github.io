---
title: Content
icon: lucide/layers
---

# Content

What Portal converts today, and how far:

| | Content | Status | |
|---|---|---|---|
| :lucide-sword: | [Items](items.md) | :lucide-circle-check:{ .ok } Supported | 1.21.4+ item definitions and `custom_model_data` overrides; 3D models, sprites, animated textures, using and charging states. |
| :lucide-smile: | [Fonts & Emoji](fonts.md) | :lucide-circle-check:{ .ok } Supported | Bitmap fonts become Bedrock glyph sheets. Moved glyphs need the [plugin](../plugin/index.md) to show. |
| :lucide-image: | [Inventory icons](icons.md) | :lucide-circle-check:{ .ok } Supported | 3D items are drawn like a Java inventory slot. No tint. |
| :lucide-panels-top-left: | GUI | :lucide-circle-alert:{ .partial } Partly | Only glyphs drawn in fonts. Menus and container backgrounds are left out. |
| :lucide-box: | Blocks | :lucide-circle-x:{ .no } Not yet | |
| :lucide-shield: | Armor, elytra, trims | :lucide-circle-x:{ .no } Not yet | Armor trim sprites (`paletted_permutations`) use a placeholder on items. |
| :lucide-bug: | Entities | :lucide-circle-x:{ .no } Not yet | ModelEngine bones are left out by default. |
| :lucide-volume-2: | Sounds, languages, shaders | :lucide-circle-x:{ .no } Not yet | |

## The pipeline

```mermaid
flowchart TD
    A[Open the pack<br/>zip or folder, apply overlays] --> B[Vanilla assets<br/>from Mojang, cached]
    B --> C[Scan items<br/>1.21.4+ definitions and custom_model_data overrides]
    C --> D[Build variants<br/>Geyser predicates, using / charging states]
    D --> E[Leave out excluded namespaces]
    E --> F[Pick the vanilla item of each item]
    F --> G[Write the Bedrock pack<br/>geometry, textures, attachables, icons, fonts]
    G --> H[.mcpack, items_mapping.json, font_remap.json]
```

Every lookup of a model or texture tries the pack first and vanilla second, like the game.

For the full technical reference, including every deliberate difference from the older Furnace converter,
see [`docs/conversion.md`](https://github.com/PortalMCTool/converter/blob/main/docs/conversion.md) in the [converter repository](https://github.com/PortalMCTool/converter).
