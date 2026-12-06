---
title: Configuration
icon: lucide/settings
---

# Configuration

Portal is configured in three places:

| Where | What | Changes |
|---|---|---|
| [`/portal convert`](usage.md#portal-convert) | The pack, the content config, the vanilla item and the Minecraft version of one conversion. | Every run |
| [Content config](../content/config.md) (`portal.json`) | Namespaces to leave out and the vanilla item of each item. | Per pack |
| `plugins/Portal/config.yml` (this page) | How the pack is built (icons, fonts, sounds, player animations), Geyser, text rewriting, downloads. | Rarely |

Run `/portal reload` after editing `config.yml`. A value that cannot be used is replaced by its default and a
warning is written to the console.

## Default file

The file Portal creates, with its comments left out:

```yaml
convert:
  name: "Portal Pack"
  icon-size: 128
  vanilla-item: paper
  fonts:
    enabled: true
    remap: true
    scaling: pixel
    max-sheet: 1024
  sounds: true
  player-animations: true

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
:   The pack name Bedrock players see. Also names the `.mcpack` file.

`icon-size`
:   Size in pixels of the inventory icons drawn for 3D items, from `16` to `1024`. A bigger icon is the same
    picture with more pixels.

`vanilla-item`
:   On Bedrock, a custom item replaces a vanilla item. This one is used for every item that has none (items
    outside the `minecraft` namespace that the content config does not name) when `/portal convert` has no
    `--vanilla-item`. Blank means `paper`. See [Choosing the vanilla item](../content/config.md#choosing-the-vanilla-item).

`sounds`
:   Turn the pack's `sounds.json` into Bedrock sounds and copy the audio files into the pack. A new sound
    plays on Bedrock under the name the server uses (`myserver:boom`); a changed vanilla sound replaces the
    Bedrock sound Geyser plays for it. `false` leaves every sound out, which also makes the pack smaller.
    See [Sounds](../content/sounds.md).

`player-animations`
:   Make custom bows, crossbows and shields move the player's arms like the vanilla ones (drawing, charging,
    blocking). Bedrock picks these animations by the item's name, so the pack replaces the player's
    animation controllers, and with a crossbow also the player entity (`minecraft:player`). These files are
    only added when the pack has such an item. Turn it off when another pack on the server replaces the same
    files.

### `convert.fonts`

See [Fonts & Emoji](../content/fonts.md) for what these do.

`enabled`
:   Turn the pack's fonts into Bedrock glyph sheets.

`remap`
:   Glyphs that cannot stay at their own character are drawn at a free character and listed in
    `font_remap.json`, which the text rewriting applies. `false` converts only the glyphs that can stay.

`scaling`
:   How a glyph whose texture has more pixels than it is drawn tall is reduced: `pixel` (default, keeps
    sharp pixel colours), `smooth` (averages, softer) or `sharp` (keeps every texture pixel and draws the
    glyph bigger than on Java).

`max-sheet`
:   The largest glyph sheet side in pixels. `1024` caps a glyph cell at 64 pixels; bigger glyphs shrink or
    are left out.

## `geyser`

`install`
:   Copy the result into Geyser's `packs/` and `custom_mappings/` folders after each conversion. See
    [Geyser](geyser.md).

`folder`
:   Geyser's data folder. Blank uses the Geyser-Spigot plugin's folder. Relative paths start at the server
    folder. Set it when Geyser runs as a standalone or on another plugin folder.

## `text`

`rewrite`
:   Rewrite the text sent to Bedrock players with the font remap (chat, titles, boss bars, scoreboards,
    tab list, containers, item names and lore, entity names). Players are recognised through Floodgate or
    Geyser; Java players are never touched. See [Fonts & Emoji](../content/fonts.md#what-the-server-rewrites).

## `download`

Used when the pack of `/portal convert` is a link.

`max-size-mb`
:   The largest pack a link may deliver.

`timeout-seconds`
:   How long the download may take (at least 5).
