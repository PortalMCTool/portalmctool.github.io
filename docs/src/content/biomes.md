---
title: Biomes
icon: lucide/mountain-snow
---

# Biomes

Portal converts custom Java worldgen biomes into Geyser's custom biome mapping file (`biomes_mapping.json`,
installed as `custom_mappings/portal_biomes.json`) and copies custom biome tint colormaps
(`textures/colormap/grass.png`, `foliage.png` and `dry_foliage.png`) into the Bedrock pack. It is on by default;
turn it off with `convert.biomes: false` in [`config.yml`](../plugin/configuration.md#convert) or `--no-biomes` on
the [command line](../manual/command-line.md#options).

!!! note "Geyser requirement"

    Custom biome mappings (`portal_biomes.json`) require a Geyser version with custom biome support (Geyser 2.13+).
    Older Geyser releases safely ignore `portal_biomes.json` while still loading custom `textures/colormap/*.png`
    from the Bedrock `.mcpack`.

## Where biomes come from

Portal resolves custom biomes in priority order (`portal.json` > source pack > server biome registry / CLI datapacks):

1. **[Content config](config.md#biomes)** (`biomes` section in `portal.json`): overrides discovered biomes, leaves
   biomes out (`exclude: true`), or defines standalone custom biomes.
2. **Embedded `data/` inside the source pack**: `data/<namespace>/worldgen/biome/**/*.json` when a combined
   resource and data pack is converted directly.
3. **Server biome registry (Paper plugin) or `--datapack` (CLI)**:
   - **On Paper** (`convert.biomes: true`): Portal reads the server's live `minecraft:worldgen/biome` registry
     directly in memory (Paper 1.20.5+). This automatically captures **both** enabled worldgen datapacks (such as
     Terralith or Stellarity, regardless of world folder name or overlays) **and** runtime world-generation plugins
     that inject biomes in memory (such as TerraformGenerator, Terra or Iris) — no `--providers` flag is required.
   - **On the command line**: pass one or more `--datapack <dir|zip>` flags to `convertPack` or `exportPack`.

## What is converted

Portal omits `options.pack_uuid` in `biomes_mapping.json` so Geyser generates and delivers its own client biome
resource pack (`cache/custom_biomes.mcpack`), including Vibrant Visuals atmosphere and water settings.

| Java biome property | Geyser mapping output | Notes |
|---|---|---|
| `effects.water_color` | `effects.water_color` | Supports `#rrggbb` strings and legacy 24-bit RGB integers. |
| `effects.grass_color` | `effects.grass_color` | Resolved with `grass_color_modifier` (`dark_forest` darkens the explicit color or samples `colormap/grass.png` at `(temperature, downfall)`; `swamp` defaults to `#6a7039`). |
| `effects.foliage_color` | `effects.foliage_color` | When omitted, Bedrock tints foliage from `textures/colormap/foliage.png` using the biome's climate. |
| `effects.dry_foliage_color` | `effects.dry_foliage_color` | 1.21.5+ leaf litter and dry foliage tint. |
| `attributes["minecraft:visual/sky_color"]` or `effects.sky_color` | `attributes["minecraft:visual/sky_color"]` | Legacy `effects.sky_color` is automatically upgraded to `attributes`. |
| `attributes["minecraft:visual/fog_color"]` or `effects.fog_color` | `attributes["minecraft:visual/fog_color"]` | Legacy `effects.fog_color` is automatically upgraded to `attributes`. |
| `attributes["minecraft:visual/water_fog_color"]` or `effects.water_fog_color` | `attributes["minecraft:visual/water_fog_color"]` | Legacy `effects.water_fog_color` is automatically upgraded to `attributes`. |
| `attributes["minecraft:visual/water_fog_end_distance"]` | `attributes["minecraft:visual/water_fog_end_distance"]` | Direct numeric distances (`>= 0`). Dynamic attribute modifier objects are skipped. |
| `attributes["minecraft:visual/ambient_particles"]` or `effects.particle` | `geyser.precipitation` | Converts `minecraft:ash`, `white_ash`, `crimson_spore` (`red_spores`) and `warped_spore` (`blue_spores`) using Geyser's Nether probability-to-density ratios. Other Java particles have no Bedrock biome equivalent and are omitted with an info message. |

### Vanilla biome overrides

Datapacks often include `data/minecraft/worldgen/biome/<name>.json` solely to add custom features, structures or
mob spawners without changing colors. Portal compares `minecraft:*` datapack biomes against the bundled vanilla
biome table (`java_biomes.json`) and **skips visually unchanged vanilla biomes** so Bedrock players keep native
vanilla biome IDs. A `minecraft:*` biome is emitted only when its climate or visual properties differ from vanilla,
or when a non-universal entry in `portal.json` (`minecraft:plains`, `minecraft:*`) targets it explicitly.

## Colormaps

If the source resource pack contains custom `256 × 256` PNG colormaps under `assets/minecraft/textures/colormap/`:

- `grass.png` → `textures/colormap/grass.png`
- `foliage.png` → `textures/colormap/foliage.png`
- `dry_foliage.png` → `textures/colormap/dry_foliage.png`

Portal repairs broken PNG checksums automatically, skips colormaps that are pixel-identical to vanilla, warns and
skips images whose dimensions are not `256 × 256`, and preserves their fixed paths even when the pack optimizer
is enabled.
