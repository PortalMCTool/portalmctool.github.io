---
title: Blocks
icon: lucide/box
---

# Blocks

A Java server has no custom blocks. Plugins such as ItemsAdder, Nexo or Oraxen reuse states of vanilla blocks
that look alike in survival: the 1,350 states of a note block (instrument, note, powered), the 128 of a
tripwire, the 64 of each mushroom block and of the chorus plant. The resource pack gives those states other
models in `assets/minecraft/blockstates/<block>.json`.

Portal finds every state the pack shows differently from vanilla and turns it into a
[Geyser custom block](https://geysermc.org/wiki/geyser/custom-blocks). Only those states change; the rest of
the block stays vanilla. It is on by default. Turn it off with `convert.blocks: false` in
[`config.yml`](../plugin/configuration.md#convert) or `--no-blocks` on the
[command line](../manual/command-line.md#options).

Blocks need nothing from the server at play time, so they work the same with the plugin and with a
[manual conversion](../manual/index.md).

## What is written

| File | Where it goes |
|---|---|
| `blocks_mapping.json` | Geyser's `custom_mappings/` (the plugin installs it as `portal_blocks.json`). |
| Block textures, `textures/terrain_texture.json`, `textures/flipbook_textures.json` | Inside the `.mcpack`. |
| Block geometry (`models/blocks/...`) and culling rules (`block_culling/...`) | Inside the `.mcpack`. |

Geyser registers custom blocks when it starts. **Restart the server** (or Geyser) after a conversion that
changed the blocks; `/geyser reload` is not enough for them.

Geyser's `enable-custom-content` must stay `true` (the default).

## Which states are converted

For each block state file of the pack, Portal resolves every state of the block the way Java does, for the
pack and for vanilla, and compares them:

- A selector names only some properties (`"instrument=banjo"`) and covers every state that has them. When
  several selectors match a state, the last one wins.
- A `multipart` file shows the models of every case that applies.
- A state whose models, rotation and `uvlock` are the same as vanilla's is left alone, even when the pack
  writes it differently (`block/note_block` and `minecraft:block/note_block`).
- A state the pack gives no model is left alone (Bedrock keeps its own block).

Geyser only accepts states it knows, so Portal ships the list of every block state of the latest Minecraft
release, the release Geyser follows. A weekly job proposes an update when a release changes it.

## How a model becomes a Bedrock block

- **A full cube** (one element from `0,0,0` to `16,16,16`, every face with the whole texture) uses Bedrock's own
  cube shape unless it needs custom geometry for rotated textures.
- **Any other model** becomes a Bedrock block geometry, one cube per Java element. Each face keeps its own
  texture. A model with no elements (`minecraft:empty`) becomes an invisible block (a transparent full cube).
- **Culling**: each face with a `cullface` gets a Bedrock culling rule, so it is hidden when a full, opaque
  block covers that side, as on Java. Leaves cull only against other leaves, and glass/panes cull only against
  glass of the same kind. A state that replaces a solid vanilla block also culls faces between the custom
  blocks that replace that block.
- **Rotation** follows the block state's `x` and `y` angles in multiples of 90 degrees. With `uvlock: true`,
  Portal keeps the texture aligned with the world as the block turns.
- **Multipart blocks** can combine parts that face different directions. For example, a fence can use
  one upright post and the same rail model rotated to connect north and east. Portal rotates each part
  and its culling directions, applies its own `uvlock` setting, then combines the parts into one model.
- **Transparency**: a texture with fully transparent pixels is drawn cut out, one with partly transparent
  pixels is blended, any other is opaque. A block that is not a solid opaque cube lets light through.
- **Animated textures** are animated on Bedrock too, with Java's frame order and timing.
- **Shading**: `ambientocclusion` and an element's `shade` are kept.

## Light

A converted block gives off the light of the vanilla state it replaces (for example a lit campfire or a
sea pickle with 3 pickles). When a plugin makes a custom block give off light, the plugin can tell Portal
about it (ItemsAdder and Nexo do this automatically) or you can set it in the
[content config](config.md#blocks).

## Tint

On Java a face with a `tintindex` is coloured only when its **block** has a colour: the grass and leaves of the
biome, water, redstone dust. A tinted face of a note block's model stays white. Portal follows the block:

| Block | On Bedrock |
|---|---|
| Grass block, short and tall grass, ferns, bush, sugar cane, stems of pink petals and wildflowers | The biome's grass colour |
| Oak, jungle, acacia, dark oak and mangrove leaves, vines | The biome's foliage colour |
| Birch leaves, spruce leaves | Their fixed colour |
| Leaf litter | The biome's dry foliage colour |
| Water, water cauldron, bubble column | The biome's water colour |
| Redstone dust, melon and pumpkin stems, lily pad | The colour of the state (power, age), drawn into the texture |
| Any other block | No colour, as on Java |

## Limitations

- **Random models.** A state that lists several models picks one at random on Java. Bedrock cannot, so it
  always shows the first one (an info in `diagnostics.txt` counts them).
- **Rotation angles.** Portal skips a state if any part's blockstate `x` or `y` angle is not a multiple
  of 90 degrees. This restriction does not apply to element rotations inside the model.
- **Size.** Bedrock refuses a block model longer than 30 pixels on any side, or that reaches further than 30
  pixels from the block; such a model is skipped with a warning.
- **Light.** A block that gives off light in a way Portal cannot see (not the vanilla state it replaces and not
  declared by a provider or the config) stays dark. Collision, the selection box and breaking follow the vanilla
  block, as Geyser handles them.
- **Only the look of the block changes.** A block that only changes its texture (a retextured stone, without
  a new block state file) is a vanilla retexture, which is not converted yet.
- **Not tried in a Bedrock client yet.** The direction of rotations and of the east and west faces are taken
  from Bedrock's documentation. If a block looks turned or mirrored, please
  [open an issue](https://github.com/PortalMCTool/Portal/issues).
