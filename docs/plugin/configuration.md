---
title: Configuration
icon: lucide/settings
---

# Configuration

Everything is in `plugins/Portal/config.yml`. Run `/portal reload` after a change, and `/portal convert`
after changing `pack` or `convert`. A value that cannot be used is replaced by its default and a warning is
written to the console.

## Default file

```yaml
pack:
  source: ""
  format: 0
  minecraft-version: ""

convert:
  name: "Portal Pack"
  icon-size: 128
  exclude:
    - modelengine
  vanilla-item: paper
  map: []
  on-start: false
  fonts:
    enabled: true
    remap: true
    scaling: pixel
    max-sheet: 1024

geyser:
  install: true
  folder: ""

text:
  rewrite: true

download:
  max-size-mb: 512
  timeout-seconds: 120
```

## `pack`

`source`
:   The Java resource pack: a `.zip` or a folder, relative to `plugins/Portal/`, or an `https://` link to a
    zip. Plain `http://` links are refused. Dropbox and Google Drive share links are turned into direct
    downloads; the link must work without signing in. Required: a conversion fails until it is set.

`format`
:   The resource pack format used to pick the pack's overlays (the folders listed in `pack.mcmeta` for
    specific versions). `0` uses the format of the server's Minecraft version.

`minecraft-version`
:   The vanilla version whose models and textures the pack builds on, for example `1.21.11`. Blank uses the
    server's version. The client jar of that version is downloaded from Mojang once and kept in `cache/`.

## `convert`

`name`
:   The pack name Bedrock players see. Also names the `.mcpack` file.

`icon-size`
:   Size in pixels of the inventory icons drawn for 3D items, from `16` to `1024`. A bigger icon is the same
    picture with more pixels.

`exclude`
:   Namespaces left out of the conversion. The default, `modelengine`, removes the bones of ModelEngine
    entity models: hundreds of items nobody holds, which make the pack several times bigger. Use `[]` to
    convert everything. See [Items](../content/items.md#namespaces-left-out).

`vanilla-item`
:   On Bedrock, a custom item replaces a vanilla item. Items from 1.21.4+ packs outside the `minecraft`
    namespace (for example `assets/example/items/ruby.json`) have no vanilla item of their own, so they all
    use this one. Blank skips them (with a warning).

`map`
:   A different vanilla item per item, as `<item id>=<vanilla item>`. The item id is the file under
    `assets/<namespace>/items/`, so `assets/example/items/gems/ruby.json` is `example:gems/ruby`. An entry
    here wins over `vanilla-item`.

    ```yaml
    map:
      - "example:ruby=diamond"
      - "example:gems/sapphire=emerald"
    ```

    The vanilla item must exist in the vanilla version used; otherwise the item is reported as an error and
    skipped.

`on-start`
:   `true` converts once the server has finished starting. Useful when the pack is a link that changes;
    otherwise leave it off and run `/portal convert` when the pack changes.

### `convert.fonts`

See [Emoji and fonts](../content/fonts.md) for what these do.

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
    Geyser; Java players are never touched. See [Emoji and fonts](../content/fonts.md#what-the-server-rewrites).

## `download`

`max-size-mb`
:   The largest pack a link may deliver.

`timeout-seconds`
:   How long the download may take (at least 5).
