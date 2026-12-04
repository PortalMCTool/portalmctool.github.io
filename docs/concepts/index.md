# How it works

Java and Bedrock describe items, fonts and packs very differently, so a conversion is not a copy. These pages
explain what Portal does and why the result can differ from Java:

- [Items](items.md): which items are found, how they become Bedrock items, and how Geyser picks them.
- [Emoji and fonts](fonts.md): why some characters are moved and why the server must rewrite text.
- [Inventory icons](icons.md): how the icon of a 3D item is drawn.

The pipeline, in order:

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
see `docs/conversion.md` in the converter repository.
