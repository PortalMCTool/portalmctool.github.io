# Portal

Portal turns a **Minecraft Java Edition resource pack** into what **Bedrock players** need on a
[Geyser](https://geysermc.org) server: a Bedrock resource pack, a Geyser item mapping, and the emoji and
custom fonts of the pack.

```mermaid
flowchart LR
    A[Java resource pack<br/>.zip, folder or link] --> B[Portal]
    B --> C[.mcpack<br/>Bedrock resource pack]
    B --> D[items_mapping.json<br/>Geyser custom items]
    B --> E[font_remap.json<br/>characters to replace]
    C --> G[Geyser packs/]
    D --> H[Geyser custom_mappings/]
    E --> P[Portal rewrites text<br/>for Bedrock players]
```

## What it converts

- **Custom items**: 1.21.4+ item definitions (`assets/<namespace>/items/*.json`) and older
  `custom_model_data` overrides, including 3D models, animated textures and the bow, crossbow, shield and
  fishing rod states. Each 3D item gets an inventory icon drawn the way a Java inventory slot draws it.
- **Emoji and fonts**: the bitmap glyphs of every font in the pack become Bedrock glyph sheets. Glyphs
  that Bedrock cannot show at their own character are moved to free characters, and the plugin swaps those
  characters in the text it sends to Bedrock players.

It does not convert blocks, entities, armor, sounds or GUI backgrounds. See [Limitations](limitations.md).

## Where to start

<div class="grid cards" markdown>

-   **I run a server**

    ---

    Install the Paper plugin, point it at your pack and let it install the result into Geyser.

    [Server admins](server/index.md)

-   **I only want the converted files**

    ---

    Convert a pack from the command line or on GitHub Actions, without a server.

    [Converting a pack](convert/index.md)

-   **I want to know why something looks different**

    ---

    How items, fonts and icons are mapped from Java to Bedrock.

    [How it works](concepts/index.md)

-   **I want to build on it**

    ---

    Modules, the converter as a library, building and testing.

    [Developers](developer/index.md)

</div>

!!! warning "Early software"

    Portal is at version `0.1.0-SNAPSHOT`. The output is checked for structure (every file a pack refers
    to exists), but it has **not yet been loaded in a real Bedrock client**, and the text rewriting has not
    yet seen a real Bedrock player. Expect rough edges and please report what you see.
