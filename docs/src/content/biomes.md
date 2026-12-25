---
title: Biomes
icon: lucide/mountain-snow
---

# Biomes

## Custom biomes

Portal does not convert custom worldgen biomes. Geyser handles them itself:

- **Geyser 2.13.0+ on Paper, Fabric or NeoForge** registers the server's datapack, mod and plugin biomes when it
  starts, with their colors, fog and ash or spore particles. On Paper the server must run the newest Java version
  that Geyser supports.
- **Other setups** (Spigot, older Paper, proxies, standalone) need a biome mapping file in Geyser's
  `custom_mappings/` folder or the Geyser API.

See [Geyser's custom biome guide](https://geysermc.org/wiki/geyser/custom-biomes) for both.

## Colormaps

If the source resource pack contains custom `256 × 256` PNG colormaps under `assets/minecraft/textures/colormap/`,
Portal copies them into the Bedrock pack:

- `grass.png` → `textures/colormap/grass.png`
- `foliage.png` → `textures/colormap/foliage.png`
- `dry_foliage.png` → `textures/colormap/dry_foliage.png`

Portal repairs broken PNG checksums automatically, skips colormaps that are pixel-identical to vanilla, warns and
skips images whose dimensions are not `256 × 256`, and preserves their fixed paths even when the pack optimizer
is enabled.
