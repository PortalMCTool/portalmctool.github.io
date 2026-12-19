---
title: Item tooltips
icon: lucide/message-square
---

# Item tooltips

Portal converts Java tooltip backgrounds and frames into Bedrock inventory UI. For example, two
diamond swords can have different frames even when their names and lore are identical. Java selects
the artwork with [`minecraft:tooltip_style` in Java Edition 1.21.2 and newer](https://www.minecraft.net/en-us/article/minecraft-java-edition-1-21-2).

## Set up a style

1. Put the PNGs in the Java resource pack. For a style called `portal:diamond`, use
   `assets/portal/textures/gui/sprites/tooltip/diamond_frame.png` and optionally
   `assets/portal/textures/gui/sprites/tooltip/diamond_background.png`. Keep each sprite's
   `.png.mcmeta` alongside it. Subfolders are part of the style ID.
2. Use [Portal on Paper](../plugin/installation.md) with PacketEvents and Geyser or Floodgate.
   Leave `convert.tooltips` and `text.rewrite` enabled. Run `/portal convert pack.zip`, then
   reload Geyser and reconnect with the new Bedrock pack.
3. Give yourself both swords on the Java server. Compare them in the Bedrock inventory.

```mcfunction
/minecraft:give @s minecraft:diamond_sword[minecraft:tooltip_style="portal:diamond"]
/minecraft:give @s minecraft:diamond_sword
```

The first sword uses the named frame. The second uses Bedrock's normal tooltip unless the pack
overrides `assets/minecraft/textures/gui/sprites/tooltip/frame.png` or `background.png`. Those
two files set the default appearance without any packet rewriting.

## Deploying a manual conversion

Install the `.mcpack` in Geyser's `packs/` directory. For named styles, copy the matching
`font_remap.json` to `plugins/Portal/` on Paper and run `/portal reload`. The `tooltip_styles`
section maps Java style IDs to private-use characters. Portal adds the chosen character to the
outgoing Bedrock lore and the UI removes it from the displayed caption. The stored item and
packets for Java players stay unchanged. Keep both files from the same conversion together.
The plugin handles this automatically for conversions it runs.

## Compatibility

- Both inventory hover and touch selection use `ui/ui_common.json`. A second pack changing the
  same controls may interfere. Disable the feature with `convert.tooltips: false` in
  [config.yml](../plugin/configuration.md#convert) or `--no-tooltips` on the
  [command line](../manual/command-line.md). Convert again after changing the setting.
- Keep the lore visible for named styles. An unknown style or hidden lore gets no marker.
  If the item has no lore, Portal adds a marker line to the outgoing packet. Some clients may
  leave space for that line.
- Portal uses nine-slice borders and stretches the inner region, converting `.png.mcmeta`
  `animation` frames on backgrounds and frames into Bedrock UI flipbooks (stepped without
  `interpolate` frame blending). Tiling, native bundle previews and automatic positioning near
  screen edges can differ from Java. The hotbar item name is separate from the inventory tooltip.
