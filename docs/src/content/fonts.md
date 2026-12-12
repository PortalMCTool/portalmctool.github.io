---
title: Fonts & Emoji
icon: lucide/smile
---

# Fonts & Emoji

Packs use fonts to add emoji, rank badges and icons to chat, titles, scoreboards and item names. Bedrock
can show them too, but its text works very differently, so Portal needs the server's help.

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
- boss bars; scoreboard objectives, team prefixes and suffixes, score display names;
- tab list header, footer and player names;
- container titles; item names, lore and written book pages;
- entity names and text displays; the disconnect message.

It keeps track of the font of each part of a message, like the game does, so the same character can be a
different emoji in two fonts.

`font_remap.json` is written with the result of a conversion. The plugin keeps the remap in use at
`plugins/Portal/font_remap.json` (and `/portal reload` reads it again); the copy in the output folder is
what you carry to another server.

A Java player's packets are not decoded at all. For Bedrock players, a message without any listed character
is passed on untouched.

**Not rewritten:** signs, sidebar lines made of entity or player names, items inside containers and bundles,
and text that other plugins send as plain strings. Those show the original character, which on Bedrock is
usually a wrong symbol.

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

## Not converted

- GUI backgrounds drawn with fonts (custom menus): too large, and they rely on negative spaces Bedrock cannot
  reproduce.
- TrueType fonts (`ttf`), `unihex` and `legacy_unicode` providers, and characters above `U+FFFF`.
