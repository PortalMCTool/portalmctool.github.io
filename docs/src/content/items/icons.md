---
title: Inventory icons
icon: lucide/image
---

# Inventory icons

Bedrock needs a picture for each custom item in the inventory. Flat items use their sprite (all layers
stacked). For 3D items Portal draws the model itself, aiming at what a **Java inventory slot** shows.

## How the icon is drawn

- The model is placed by its `display.gui` settings (rotation, translation, scale), exactly as the game
  places it. A model without `display.gui` is drawn straight, facing you.
- One model unit is 1/16 of the icon. Nothing is zoomed to fit: a plain block fills the slot, a small model
  stays small, and what sticks out of the slot is cut off, as in the game.
- Lighting uses the game's two inventory lights. With the usual block angle the top is fully lit, the left
  side at 65% and the right side at 40%. `gui_light: front` uses the flat-item lights.
- No smoothing: one texture pixel per icon pixel, like the game.
- Transparent faces are blended, so a glass shell shows what is inside it.
- Animated textures show their first frame.

The icon size is `convert.icon-size` (or `--size`), 128 pixels by default. A bigger icon is the same picture
with more pixels.

## Preview

<figure markdown>
  ![Inventory icons of 34 vanilla models drawn by Portal's renderer at 128 pixels, on a checkerboard background](../../assets/images/icon-sheet.png)
  <figcaption>Vanilla models drawn by the icon renderer at 128 pixels (the checkerboard is transparency).
  Blocks such as the cauldron, hopper, brewing stand and cake have no `display.gui` because the game never
  shows them as an item model, so they are drawn straight and clipped, as the game would draw them. The grass
  block's top is grey because tint is not handled.</figcaption>
</figure>

To draw this sheet yourself, or the models of your own pack, run `:core:renderIcon` in the Portal
repository (see [Building and testing](../../developer/building.md#tasks)).

## When the icon falls back

If the model cannot be drawn (no visible pixel, more than 4096 elements, an error), its first texture is
used as the icon and a warning is written. This happens to ModelEngine bones, which are placed far from the
centre of the slot.

## Tint

For 1.21.4+ Java definitions, `minecraft:constant` and `minecraft:dye` apply to the layer or face
with the corresponding tint index. A dyeable model gets a default icon and a masked icon.
See [Dye](armor.md#dye) for the Geyser requirement.

## Not handled

- Other tint sources, including biome grass and `custom_model_data.colors`.
- Arbitrary `builtin/entity` models outside the [supported special renderers](index.md#composite-and-special-models).
