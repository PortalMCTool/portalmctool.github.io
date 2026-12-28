---
title: HEX colours & Vietnamese
icon: lucide/palette
---

# HEX colours, gradients and Vietnamese text

Portal can show Java text colours and Vietnamese accents to Bedrock players. It reads the colours
that the server sends, so a gradient from a chat plugin or a `/tellraw` command works one letter
at a time. Typing a literal `#54DAF4` or a MiniMessage tag in chat does not create a colour.

This feature is **off by default**. It applies to outgoing text in the default Java font.
Java players, signed chat content and text typed into Bedrock's input box stay unchanged.

## Enable it

1. [Install Portal and PacketEvents](../plugin/installation.md) on the Paper server running
   **Geyser-Spigot**. Put the [matching Portal-Geyser JAR](../plugin/installation.md#geyser-extension)
   in that Geyser instance's `extensions/` folder. A proxy-only or standalone Geyser setup cannot
   verify the player's font pages for Paper.
2. In Geyser's `config.yml`, set `gameplay.force-resource-packs` to `true`.
3. Merge these settings into the existing sections in `plugins/Portal/config.yml`. Keep the
   [default channels](../plugin/configuration.md#hex-channels) or choose where to enable the feature.

    ```yaml
    convert:
      fonts:
        enabled: true
        remap: true
        hex:
          enabled: true

    text:
      rewrite: true
    ```

4. Run `/portal reload`, then [convert the original Java pack](../plugin/usage.md#portal-convert)
   with a command such as `/portal convert packs/merged.zip`. Portal reads the Java font from the
   vanilla assets for the selected Minecraft version. You do not need to supply font images.
5. Check the report for **Java lettering**. If you install files manually, put the
   [new pack in Geyser](../plugin/geyser.md#what-portal-copies) and the matching
   `font_remap.json` in `plugins/Portal/` on Paper. Run `/portal reload` after copying a remap.
6. Restart the server running Geyser and reconnect from Bedrock to load the new pack.

!!! note "Upgrading from a pack that replaced the Bedrock font"

    Reconvert the Java pack and replace the old `.mcpack`. Remove any older copy still selected by
    Geyser. A plugin reload alone leaves the old font images on the client. Current packs leave
    `glyph_00.png`, `glyph_01.png` and `glyph_1E.png` to Bedrock or your other resource packs.

## Test in chat

Run each Java server command as an operator in game. `@s` sends the result to you.
Keep `chat` in `text.hex.channels` for these tests.

First compare a plain line with a single HEX colour. Check the height of the letters and the
marks above and below `ế`, `ệ` and `ộ`.

```text
/tellraw @s {"text":"Kiếm Thần ế ệ ề ố ộ ớ ỡ Ắ Ặ"}
```

```text
/tellraw @s {"text":"Kiếm Thần ế ệ ề ố ộ ớ ỡ Ắ Ặ","color":"#FF88CC"}
```

For a gradient, give each letter a colour. This example runs from cyan to blue.

<figure class="hex-example">
  <div role="img" aria-label="Birdflo, seven letters from light cyan to deep blue"><span style="color:#54DAF4">B</span><span style="color:#54C6EB">i</span><span style="color:#54B2E2">r</span><span style="color:#549ED9">d</span><span style="color:#548AD1">f</span><span style="color:#5476C8">l</span><span style="color:#5462BF">o</span></div>
  <figcaption>Target colours for the command below. Bedrock may use nearby shades.</figcaption>
</figure>

```text
/tellraw @s [{"text":"B","color":"#54DAF4"},{"text":"i","color":"#54C6EB"},{"text":"r","color":"#54B2E2"},{"text":"d","color":"#549ED9"},{"text":"f","color":"#548AD1"},{"text":"l","color":"#5476C8"},{"text":"o","color":"#5462BF"}]
```

## Keep specific colours { #exact-colours }

Bedrock can ignore colour codes on private-use glyphs. Portal draws the colour into each glyph
and sends it with a white text style. It can also use ordinary Unicode letters with a native
Bedrock colour. It picks the nearest available shade, so adjacent steps can look identical.

To keep all seven colours of the example, add `exact-colors` under `convert.fonts.hex`.
Quote each value so YAML treats the `#` as part of the colour. Run the conversion and installation
steps again after changing the list.

```yaml
convert:
  fonts:
    hex:
      enabled: true
      exact-colors: ["#54DAF4", "#54C6EB", "#54B2E2", "#549ED9", "#548AD1", "#5476C8", "#5462BF"]
```

Each requested colour takes one set of letters. With the default limit of 24 sets, one is white
and up to 23 are available for your colours. Portal takes them in list order, skips duplicates
and fills any remaining sets from its own palette. Put your most important colours first.

## Vietnamese text

A single Unicode character such as `ế` can make Bedrock shrink a whole chat line. For plain
or white text, Portal substitutes just the Vietnamese letters with white glyphs from the pack.
The surrounding ASCII text keeps its original characters. For example, in `Birdflế` only the
last letter changes. A native Bedrock colour uses Unicode so that the client can apply the colour.

The pack covers 134 Vietnamese letters in upper and lower case, the English alphabet, digits and
`. : - ! ? $ %`. Spaces keep their original width. Custom fonts and existing icon mappings take
priority. Bedrock draws its own menus and input box with the fonts available on the client.

## How many colours fit? { #capacity }

Portal allocates [fonts, emoji and chest backgrounds](fonts.md) and [tooltip markers](tooltips.md)
first. The colour sets use whole free pages from `E2` to `F8`. Each page has 256 slots and each
set needs 203 slots. The default 24 sets use 4,872 slots across 20 pages.

| Free pages | What Portal can add |
|---|---|
| 20 or more | All 24 default sets. You can raise the limit to 29 if all 23 pages are free. |
| 7–19 | A smaller palette. Seven pages fit eight sets, including white. |
| 1–6 | One white set for Vietnamese text. Colours fall back to normal Bedrock text. |
| 0 | Ordinary font remapping only. |

If another Bedrock pack owns a page, add it to [`reserved-pages`](../plugin/configuration.md#font-hex)
before converting. For missing colours, small text or conflicting packs, see
[Troubleshooting](../plugin/troubleshooting.md#hex-text).
