---
title: Configuration
icon: lucide/settings
---

# Configuration

Portal is configured in three places:

| Where | What | Changes |
|---|---|---|
| [`/portal convert`](usage.md#portal-convert) | The source pack, metadata providers, content config and Minecraft version for one conversion. | Every run |
| [Content config](../content/config.md) (`portal.json`) | What each item is: left out, base item, name, offhand, creative menu, equipment (armor), raw components. | Per pack |
| `plugins/Portal/config.yml` (this page) | The default pack, metadata provider order, [custom entity folders](#custom-entity), conversion options, Geyser, text rewriting and downloads. | Rarely |

Run `/portal reload` after editing `config.yml`. Most invalid values fall back to a default with a console warning.
An invalid `geyser.display-mode` stops the next conversion.

Relative paths in `config.yml` and plugin commands start at the **server root**, the directory where
the Java process starts. Absolute paths also work. `--config server` is a config name and still selects
`plugins/Portal/content_configs/server.json`. Portal keeps downloads, cache and output in its data folder.

## Default file

The file Portal creates, with its comments left out:

```yaml
convert:
  name: "Portal Pack"
  icon-size: 128
  source: ""
  fonts:
    enabled: true
    remap: true
    scaling: pixel
    max-sheet: 1024
  sounds: true
  player-animations: true
  blocks: true
  tooltips: true
  languages: true
  biomes: true

optimizer:
  enabled: true
  shorten-paths: true
  minify-json: true
  deduplicate-textures: true
  compression-level: 6
  validate: true
  write-path-map: false

custom-entity:
  enabled: true
  include-in-pack: false
  modelengine:
    folders: [plugins/ModelEngine/blueprints]
    aliases: []
    scale: 1
  bettermodel:
    folders: [plugins/BetterModel/models]
    aliases: []
    scale: 1

geyser:
  display-mode: portal
  install: true
  folder: ""

text:
  rewrite: true

download:
  max-size-mb: 512
  timeout-seconds: 120
```

## `convert`

`name`
:   The pack name Bedrock players see. Also names the `.mcpack` file. After you change it, delete the
    `.mcpack` with the old name from Geyser's `packs/` folder: Portal does not remove it, and Geyser
    would load both packs.

`icon-size`
:   Size in pixels of the inventory icons drawn for 3D items, from `16` to `1024`. A bigger icon is the same
    picture with more pixels.

`source`
:   The pack to convert when the command names none. Choose a path such as `packs/merged.zip`,
    an HTTPS link or a plugin name. `/portal convert <pack>` overrides this setting.
    Leave it blank to require a pack argument.

    - `ia` or `itemsadder` looks for `data/resource_pack` in the ItemsAdder folder, then the newest ZIP
      in `output/`, then the newest ZIP in the plugin folder itself.
    - `nexo` checks `pack/pack.zip`, `pack.zip` and the unpacked `pack/` folder in the Nexo folder, in order.

`sounds`
:   Turn the pack's `sounds.json` into Bedrock sounds and copy the audio files into the pack. A new sound
    plays on Bedrock under the name the server uses (`myserver:boom`); a changed vanilla sound replaces the
    Bedrock sound Geyser plays for it. `false` leaves every sound out, which also makes the pack smaller.
    See [Sounds](../content/sounds.md).

`player-animations`
:   Make custom bows, crossbows, shields, tridents and spears move the player's arms like the vanilla ones
    (drawing, charging, blocking, throwing, thrusting), and make custom items swing in first person. Every pack
    with a converted item gets the swing animation and `entity/player.entity.json`, which supplies the swing's
    rotation factor. Packs with custom bows, crossbows, shields, tridents or spears also get the player's
    animation controllers (and `animations/animation.portal.spear.json` when a custom spear converts). The swing
    fix applies to every attachable, including vanilla armor. Turn this option off when another pack
    replaces these files.

`blocks`
:   Turn the block states the pack shows differently from vanilla (the note block, tripwire or mushroom
    states that ItemsAdder, Nexo and others use for custom blocks) into Geyser custom blocks, installed as
    `custom_mappings/portal_blocks.json`. Geyser registers custom blocks when it starts, so restart the server
    after a conversion that changed them. See [Blocks](../content/blocks.md).

`tooltips`
:   Convert [item tooltip frames and backgrounds](../content/tooltips.md). Named styles also need
    `text.rewrite`. The default frame can work independently of the font and text settings.

`languages`
:   Convert the pack's `assets/<namespace>/lang/*.json` files into Geyser locale overrides
    (`locales/overrides/<locale>.json`, merged safely so manual entries are preserved) and Bedrock
    `texts/*.lang` files, with remapped font glyphs applied. Geyser loads locale overrides when it starts, so
    restart the server after a conversion that changed them. See [Languages](../content/languages.md).

`biomes`
:   Convert custom worldgen biomes (from the server's live biome registry — covering enabled datapacks as well as
    worldgen plugins such as TerraformGenerator, Terra or Iris — plus embedded `data/` in the source pack and
    `biomes` in `portal.json`) into `custom_mappings/portal_biomes.json`, and copy custom `256 × 256` `grass.png`,
    `foliage.png` and `dry_foliage.png` colormaps into the Bedrock pack. Requires Geyser with custom biome support;
    restart Geyser after changing custom biomes. See [Biomes](../content/biomes.md).

### `convert.fonts`

See [Fonts & Emoji](../content/fonts.md) for what these do.

`enabled`
:   Convert font sheets and configured [chest backgrounds](../content/fonts.md#chest-backgrounds).

`remap`
:   Glyphs that cannot stay at their own character are drawn at a free character and listed in
    `font_remap.json`, which the text rewriting applies. The plugin keeps the remap in use at
    `plugins/Portal/font_remap.json`; the output folder keeps a copy for another server. `false`
    converts only the glyphs that can stay.

`scaling`
:   How a glyph whose texture has more pixels than it is drawn tall is reduced: `pixel` (default, keeps
    sharp pixel colours), `smooth` (averages, softer) or `sharp` (keeps every texture pixel and draws the
    glyph bigger than on Java).

`max-sheet`
:   The largest glyph sheet side in pixels. `1024` caps a glyph cell at 64 pixels; bigger glyphs shrink or
    are left out.

## `optimizer`

Paper enables the optimizer by default, including on upgrades where this section is missing.
Use `optimizer.enabled: false` to turn it off server-wide unless a pack enables it explicitly.
Run `/portal reload` after editing the YAML.

The selected [content config](../content/config.md#pack-optimizer) overrides individual settings.
For example, with `compression-level: 3` in YAML, a pack can disable path shortening and keep level 3.

```json
{"optimizer": {"shorten_paths": false}}
```

Use hyphens in YAML and underscores in JSON. Missing or invalid JSON values keep their YAML defaults.
A named `--config` replaces the embedded `portal.json` and inherits directly from the server defaults.

## `providers`

This optional top-level list selects metadata for both `convert` and `export`. For example, to read
ItemsAdder, Nexo and datapack settings for one pre-merged pack, add the list alongside `convert`.

```yaml
convert:
  source: "packs/merged.zip"

providers:
  - itemsadder
  - nexo
  - datapack:
      folders: ["world/datapacks/*"]
      excludes: ["world/datapacks/skipdp"]
```

The first matching provider wins below your content config. `ia` and `itemsadder` mean the same plugin,
and `dp` is a shorthand for `datapack` (including in `- dp:` map entries).
ItemsAdder and Nexo read their installed plugin's files. The source pack needs to contain the assets
for all selected providers.

- Omit `providers` to follow the source plugin, or use no metadata for a file or link.
- Set `providers: []` to disable metadata even for plugin sources.
- Use [`--providers ia,datapack` or `--providers none`](usage.md#providers) to change the order or selection
  for one run. The command keeps the datapack paths configured here.
- A malformed list or unknown name triggers a warning and restores automatic selection for the whole list.

### Datapacks

Use `datapack` for [item metadata](../content/config.md#provider-configs). Set `convert.source` to the
matching **resource pack**, or use `ia` or `nexo` if that plugin already includes the assets.

- Each `folders` entry selects **one datapack**, either a folder containing `pack.mcmeta` and `data/`
  or a ZIP such as `world/datapacks/gems.zip`. A path like `world/datapacks/gems` selects just that folder.
- Use `world/datapacks/*` to select direct children, or `world/datapacks/*.zip` to select only ZIPs.
  Portal processes the list in order and sorts each pattern's matches by filename. Earlier packs win
  when they contain the same recipe, loot table or `.mcfunction` path.
- `excludes` uses the same server-relative paths and patterns. Include the extension to skip a ZIP.
  Exclusions apply to the whole list. Portal reads each selected path once.
- A plain `- datapack` (or `- dp`) uses `world/datapacks/*` and no exclusions. Set `folders: []` to read nothing.
  Portal scans the selected files even if the server has disabled a datapack. Exclude those packs explicitly.

### Updating an existing config

Move `convert.providers` to the top level. Remove the old `providers.<plugin>.pack` entries and put
the desired path or URL in `convert.source`. Portal warns about old keys and ignores them.
For example, change `../ItemsAdder/output/generated.zip` to `plugins/ItemsAdder/output/generated.zip`
and list `itemsadder` under `providers` to keep reading its metadata. Use `source: ia` if you also
need the fallback assets from `contents/*/resourcepack`.

## `custom-entity`

Use these settings for [ModelEngine and BetterModel](../content/custom-entities.md). They apply to local files
on the Paper server. A downloaded Java pack or `portal.json` cannot add model folders.

| Setting | Default | Effect |
|---|---|---|
| `enabled` | `true` | Enables entity conversion and synchronization for Bedrock players. |
| `include-in-pack` | `false` | Paper reads separate outputs from `/portal entity`. Set to `true` to build and read models in the [main pack](../content/custom-entities.md#include-models-in-the-main-pack). |

Each engine has its own `folders`, `aliases` and `scale` under `modelengine` or `bettermodel`.

- **Folders.** List one or more roots. Portal scans subfolders for `.bbmodel` files. An empty
  list skips that engine's input.
- **Aliases.** Each entry maps a file path relative to a configured root to a Bedrock model name.
  Portal uses the filename without its extension by default, lowercases it and replaces runs of
  characters outside `a-z`, `0-9` and `_` with an underscore. The engine still looks up the original
  file name. Give models distinct source names as well as distinct Bedrock IDs.
- **Scale.** A visual multiplier greater than zero and at most `64`. Invalid values revert to `1`.
  The engine still controls the hitbox.

For example, this changes the Bedrock ID of `plugins/ModelEngine/blueprints/boss/dragon.bbmodel`
to `portal:me_fire_dragon`. BetterModel IDs start with `portal:bm_`.

```yaml title="Merge into plugins/Portal/config.yml"
custom-entity:
  modelengine:
    aliases:
      - "boss/dragon.bbmodel=fire_dragon"
```

Run `/portal reload` to apply settings, then [rebuild and install the pack](../content/custom-entities.md#convert-your-first-model)
after changing inputs, scale or aliases.

## `geyser`

`display-mode`
:   Defaults to `portal`. Choose `full` for a base pack, `overlay` for an additional pack
    or `off` to omit display resources. An invalid mode or conflicting
    pack setting fails conversion. See [Choose a mode](displays.md#choose-a-mode).

`install`
:   Publish the pack, mappings and locale overrides to Geyser's data folder.
    Portal keeps the main output in `plugins/Portal/output/` and separate entity packs in
    `plugins/Portal/output-entity/`. See [Geyser](geyser.md).

`folder`
:   Geyser's data folder. Blank uses the Geyser-Spigot plugin's folder. Relative paths start at the server
    folder. Set it when Geyser runs as a standalone or on another plugin folder.

## `text`

`rewrite`
:   Rewrite the text sent to Bedrock players with the font remap (chat, titles, boss bars, scoreboards,
    tab list, containers, item names, lore, books and nested shulker/bundle items, entity names, and signs).
    Players are recognised through Floodgate or Geyser; Java players are never touched. See
    [Fonts & Emoji](../content/fonts.md#what-the-server-rewrites). This also applies the lore markers for
    [named tooltip styles](../content/tooltips.md).

## `download`

Used when the pack of `/portal convert` is a link.

`max-size-mb`
:   The largest pack a link may deliver.

`timeout-seconds`
:   How long the download may take (at least 5).
