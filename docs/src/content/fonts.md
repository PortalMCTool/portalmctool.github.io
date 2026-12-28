---
title: Fonts & Emoji
icon: lucide/smile
---

# Fonts & Emoji

Packs use fonts to add emoji, rank badges and icons to chat, titles, scoreboards and item names. Bedrock
can show them too, but its text works very differently, so Portal needs the server's help.

For coloured chat, gradients and Vietnamese accents, see [HEX colours and Vietnamese text](hex.md).
The optional feature uses the space left after ordinary fonts, GUI markers and tooltips.

## Java and Bedrock

| | Java | Bedrock |
|---|---|---|
| Fonts | Any number (`assets/<ns>/font/<name>.json`). Text picks one with its `font` field. | One. No fonts at all. |
| Characters | Each font can use any character, with its own picture and size. | One picture per character, from `font/glyph_XX.png` (256 characters per sheet). |
| Free room | — | Sheets `E2` to `F8` are unused by the game: 23 × 256 = 5,888 characters. Other sheets hold letters, symbols and Bedrock's button icons. |

So a glyph can only be shown on Bedrock if it is drawn on a free sheet.

## What Portal does

1. **Glyphs that can stay.** A glyph of the default font (`minecraft:default`) whose character is already on
   a free sheet (`U+E200` to `U+F8FF`, the private use area most packs use) is drawn at its own character,
   at its Java size and position. Nothing else is needed.
2. **Glyphs that must move.** Every other glyph (a glyph of another font, or of the default font on a sheet
   Bedrock uses) is drawn at a free character, and the move is written to `font_remap.json`.
3. **Duplicates share.** Glyphs with the same picture, size and position share one character, also across
   fonts.
4. **What cannot be shown** (too big, blank, negative spaces used to draw menus, or no free character left)
   is listed as removed, so the server can drop those characters instead of showing a wrong symbol.

When the free characters run out, the default font comes first, then the smallest fonts (icon sets) before
the large ones (copies of the alphabet). What does not fit is reported per font.

## What the server rewrites

Moving a glyph is only half the job: a message still contains the old character. The plugin rewrites the
text it sends **to Bedrock players only**, using `font_remap.json`:

- system, player and disguised chat; titles, subtitles and the action bar;
- boss bars; scoreboard objectives, team prefixes and suffixes, score display names, fixed score formats,
  and sidebar entries (promoted to display names without changing score identifiers);
- tab list header, footer and player names;
- container titles; item names, lore, written book pages, villager offers, and items nested inside shulker boxes and bundles
  (up to 4 levels deep);
- signs and hanging signs (in both block entity updates and chunk data, for pre-1.21.5 JSON and 1.21.5+
  NBT text components);
- entity names and text displays; the disconnect message.

It keeps track of the font of each part of a message, like the game does, so the same character can be a
different emoji in two fonts.

`font_remap.json` is written with the result of a conversion. The plugin keeps the remap in use at
`plugins/Portal/font_remap.json` (and `/portal reload` reads it again); the copy in the output folder is
what you carry to another server.

Portal leaves Java players' packets alone. For Bedrock players, ordinary font remapping only changes
listed characters. When [HEX](hex.md) is enabled, Portal also checks the colour and Vietnamese
letters in the default font.

**Not rewritten:** text that plugins send as plain strings outside supported packets, and containers nested
deeper than 4 levels. Those show the original character, which on Bedrock is usually a wrong symbol.

Text typed by a Bedrock player is not mapped back. Chat plugins that turn `:smile:` into an emoji on the
server still work, because the rewrite happens on the way out.

## Sizes and positions

On a free sheet, one sheet pixel is one GUI pixel on Bedrock, so glyphs keep their Java size. Measured in a
client:

- A glyph sits 1 GUI pixel further right than on Java (Bedrock puts the 1 pixel gap before the glyph).
- A sheet has one cell size; Portal groups glyphs by size so one large glyph does not enlarge a sheet of
  small ones.
- The largest cell is 64 pixels with `max-sheet: 1024`. Larger glyphs shrink (down to half) or are left out.
- Bedrock cannot move a whole line of text up or down. Fonts that are copies of the alphabet with another
  `ascent` keep the shift for each glyph, but they use many characters and are the first to be left out.

## Sharp textures

Rank badges are often a 64 × 14 texture drawn 7 pixels tall: two texture pixels per screen pixel. Java
shows the extra detail; Bedrock cannot on a free sheet. `scaling` decides what to do:

<figure markdown>
  ![Rank badges ADMIN, MVP, VIP, TEAM, STAFF and PLAYER drawn four ways: as Java draws them, then with pixel, smooth and sharp scaling](../assets/images/font-scaling.png)
  <figcaption>The same rank badges from a server pack: as Java draws them, then converted with `pixel`,
  `smooth` and `sharp`. `pixel` matches Java; `smooth` blurs the letters; `sharp` keeps every texture pixel
  and draws them twice as big.</figcaption>
</figure>

`pixel` (default)
:   One real colour per pixel, chosen so that strokes of a pixel font are not cut. Badges drawn as an
    enlarged pixel font come out exactly as the original font. Detail that is finer than a pixel is lost;
    glyphs that lose at least 2% of their pixels are reported.

`smooth`
:   Averages the colours. Readable but softer, and the sheets are larger.

`sharp`
:   Keeps every texture pixel and draws the glyph larger than on Java (twice as large for such badges).
    Needs bigger cells, so fewer glyphs fit.

## Chest backgrounds

Portal automatically detects oversized chest GUI bitmaps and aligns them without manual rules:

- **Auto detection:** Large bitmap glyphs whose vertical span (`13 - ascent`) overlaps the chest panel and
  whose pixels or asset names match container artwork are promoted to chest backgrounds automatically
  (never touching regular emojis or rank badges).
- **Auto rows:** By default a background is registered for both small (1–3) and large (4–6) chests and adapts
  to the actual row count opened by the server.
- **Auto offset:** Vertically, `Y = 17 - ascent` aligns Java's chest slot grid (`y = 17`) with Bedrock
  Classic's slot grid (`y = 21`). Horizontally, the Paper plugin reads the live `OPEN_WINDOW` container title
  (summing negative-space and glyph advances from `x = 8` before negative spaces are removed) and passes the
  exact pixel shift (`-256` to `+255`) to Bedrock through hidden private-use bit markers. Without the Paper
  plugin, Bedrock falls back to centering the visible artwork across the 176 px panel.

To review, disable a false positive, or fine-tune a background manually:

1. Open the exported `.portal` file in the [editor](https://portalmctool.github.io/editor/) and switch to
   **Fonts → GUI**.
2. Turn **Use as GUI background** off to exclude a false positive (`"gui": { "enable": false }`), or turn it
   on for a custom glyph that was not auto-detected.
3. Keep **Chest rows** and **Offset** on **Auto**, or switch either dropdown to a custom value (use **Preview
   grid** while in Auto rows to inspect 1–6 row slot guides).
4. Export [`portal.json`](config.md#fonts) and convert the **original Java pack** with that config.

Portal writes `ui/chest_screen.json` and a PNG per selected character under `textures/ui/portal/`.
The marker selects Classic layout for matching chests, including on clients using Pocket UI.
Ordinary chests keep the player's UI profile. Only one background marker should appear in a title.
Portal draws the image over the vanilla panel and slot backgrounds. Leave areas transparent
where you want the original grid to show through, including the player inventory and hotbar
(Bedrock Classic's gap between chest slots and player inventory is 2 px shorter than Java's).
Items, selection highlights, titles and the close button stay above the image.

| Setting | Meaning |
|---|---|
| `rows` | Optional (`1`–`6`). Omitted (**Auto**) adapts to 1–6 rows at runtime. Setting a fixed value locks the layout to that row count. |
| `offset` | Optional `[x, y]` from the panel's top left in GUI pixels. Omitted (**Auto**) uses `y = 17 - ascent` and dynamic `x` from the container title on Paper (or centered static fallback). Setting `[x, y]` locks a fixed position. |
| `size` | `[width, height]` in GUI pixels. By default Portal uses the Java bitmap height and keeps the cell's aspect ratio. Transparent margins count. |
| `hide_title` | Defaults to `false`. Portal removes the marker (and any hidden offset bits) and keeps the remaining title. Set to `true` to hide the title. |

The Classic panel is 176 pixels wide and `112 + 18 × rows` pixels tall. The first slot starts at
`[7, 21]`.

Each rule applies to one font and character. If `minecraft:default` and `minecraft:uniform`
both define `U+E000`, they can have different backgrounds. Set the font on the character in the
Java title. The default font keeps its marker. For shared characters in other fonts, the converter
reserves a separate marker and records the substitution in `font_remap.json`. The plugin applies
it for Bedrock players. Without remapping, those additional backgrounds are skipped with a warning.
Disabling font conversion also disables these backgrounds.

## Not converted

- Non-chest container screens (anvils, furnaces, crafting tables) and layouts assembled from multiple layered background characters in one title.
- TrueType fonts (`ttf`), `unihex` and `legacy_unicode` providers, and characters above `U+FFFF`.
