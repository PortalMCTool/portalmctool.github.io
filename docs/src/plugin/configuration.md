---
title: Configuration
icon: lucide/settings
---

# Configuration

Portal is configured in three places:

| Where | What | Changes |
|---|---|---|
| [`/portal convert`](usage.md#portal-convert) | The pack (or provider), the content config and the Minecraft version of one conversion. | Every run |
| [Content config](../content/config.md) (`portal.json`) | What each item is: left out, base item, name, offhand, creative menu, equipment (armor), raw components. | Per pack |
| `plugins/Portal/config.yml` (this page) | The default pack, provider packs, and how the pack is built (icons, fonts, sounds, player animations), Geyser, text rewriting, downloads. | Rarely |

Run `/portal reload` after editing `config.yml`. A value that cannot be used is replaced by its default and a
warning is written to the console.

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
  languages: true

optimizer:
  enabled: true
  shorten-paths: true
  minify-json: true
  deduplicate-textures: true
  compression-level: 6
  validate: true
  write-path-map: false

providers:
  itemsadder:
    pack: ""
  nexo:
    pack: ""

geyser:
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
:   The pack to convert when the command names none: a provider (`ia`, `itemsadder`, `nexo`), a path
    relative to `plugins/Portal/` (or absolute), or an `https://` link. `/portal convert <pack>`
    overrides it. Blank means the command has to name one.

`sounds`
:   Turn the pack's `sounds.json` into Bedrock sounds and copy the audio files into the pack. A new sound
    plays on Bedrock under the name the server uses (`myserver:boom`); a changed vanilla sound replaces the
    Bedrock sound Geyser plays for it. `false` leaves every sound out, which also makes the pack smaller.
    See [Sounds](../content/sounds.md).

`player-animations`
:   Make custom bows, crossbows, shields and tridents move the player's arms like the vanilla ones (drawing,
    charging, blocking), and make custom items swing in first person. Every pack with a converted item
    gets the swing animation and `entity/player.entity.json`, which supplies the swing's rotation factor.
    Packs with custom bows, crossbows, shields or tridents also get the player's animation controllers. The swing
    fix applies to every attachable, including vanilla armor. Turn this option off when another pack
    replaces these files.

`blocks`
:   Turn the block states the pack shows differently from vanilla (the note block, tripwire or mushroom
    states that ItemsAdder, Nexo and others use for custom blocks) into Geyser custom blocks, installed as
    `custom_mappings/portal_blocks.json`. Geyser registers custom blocks when it starts, so restart the server
    after a conversion that changed them. See [Blocks](../content/blocks.md).

`languages`
:   Convert the pack's `assets/<namespace>/lang/*.json` files into Geyser locale overrides
    (`locales/overrides/<locale>.json`, merged safely so manual entries are preserved) and Bedrock
    `texts/*.lang` files, with remapped font glyphs applied. Geyser loads locale overrides when it starts, so
    restart the server after a conversion that changed them. See [Languages](../content/languages.md).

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

Used when `/portal convert` names a provider (`ia`, `itemsadder` or `nexo`), or when `convert.source` is
one. The plugin reads the provider's files for armor and its pack folders (see
[Usage](usage.md#providers)).

`itemsadder.pack`
:   Where the ItemsAdder pack is: a path relative to `plugins/Portal/` (or absolute), an `https://` link,
    or blank. Blank finds `data/resource_pack` in the ItemsAdder folder, or else the newest zip in its
    `output/` folder (or in its folder). Set it when ItemsAdder is not installed on the same server, or
    its pack lives elsewhere.

`nexo.pack`
:   The same for Nexo. Blank finds `pack/` in its folder, else `pack/pack.zip` or `pack.zip`.

The provider's data folder is also where its armor config is read from; with the pack of a provider set
to another location, that config still comes from the installed plugin.

## `geyser`

`install`
:   Install the Bedrock pack, item mapping and any ItemsAdder or Nexo projectile mapping in Geyser's data folder.
    A copy of each generated file is available in `plugins/Portal/output/`. See
    [Geyser](geyser.md).

`folder`
:   Geyser's data folder. Blank uses the Geyser-Spigot plugin's folder. Relative paths start at the server
    folder. Set it when Geyser runs as a standalone or on another plugin folder.

## `text`

`rewrite`
:   Rewrite the text sent to Bedrock players with the font remap (chat, titles, boss bars, scoreboards,
    tab list, containers, item names, lore, books and nested shulker/bundle items, entity names, and signs).
    Players are recognised through Floodgate or Geyser; Java players are never touched. See
    [Fonts & Emoji](../content/fonts.md#what-the-server-rewrites).

## `download`

Used when the pack of `/portal convert` is a link.

`max-size-mb`
:   The largest pack a link may deliver.

`timeout-seconds`
:   How long the download may take (at least 5).
