---
title: Troubleshooting
icon: lucide/life-buoy
---

# Troubleshooting

Start with `/portal status` and `plugins/Portal/output/diagnostics.txt`.

## The plugin does not load

- **The console reports a missing dependency `packetevents`**: install the PacketEvents plugin jar (see
  [Install](installation.md)).
- **Unsupported class file version**: the server runs Java older than 21.

## The conversion fails

"No pack is set"
:   `pack.source` is empty. Set it and run `/portal reload`.

"The pack '...' does not exist"
:   The path is relative to `plugins/Portal/`, not to the server folder.

"Only https links are accepted"
:   Use an `https://` link.

"failed: HTTP 403" or "is not a zip file"
:   The link opens a web page or asks for a login. Use a direct download link. Dropbox and Google Drive
    share links are converted automatically, but the file must be shared with anyone who has the link.

"more than download.max-size-mb"
:   Raise `download.max-size-mb`, or put the pack on the server and use a path.

"The pack cannot be read"
:   `pack.mcmeta` is missing or invalid. It must be at the root of the zip, not inside a folder in it.

Downloading vanilla assets fails
:   The server needs internet access to Mojang once per Minecraft version. You can also set
    `pack.minecraft-version` to a version that is already in `plugins/Portal/cache/`.

"Nothing could be converted"
:   The pack has no item or font that can be mapped. Check the messages: items outside the `minecraft`
    namespace need `convert.vanilla-item` or `convert.map`, and `convert.exclude` may leave out the items you
    wanted.

## Items are missing on Bedrock

1. Did Geyser reload? Run `/geyser reload` or restart.
2. Is the item in `diagnostics.txt`? Search for its id. Common reasons:
    - "no vanilla item": set `convert.vanilla-item` or add the item to `convert.map`.
    - It is in an excluded namespace (`convert.exclude`).
    - Its model uses something Bedrock or Geyser cannot express (see [Reading the diagnostics](../manual/diagnostics.md)).
3. Is `custom_mappings/portal_items.json` in Geyser's folder? If `geyser.install` is off, copy it yourself.

## Emoji show as other symbols or boxes on Bedrock

- `text.rewrite` must be `true`, and `/portal status` must say "Text rewriting for Bedrock players: on".
- Floodgate or Geyser-Spigot must be on the same server, or no player counts as Bedrock. The console warns
  "Neither Floodgate nor Geyser is loaded" in that case.
- The Bedrock player must have accepted the resource pack.
- Some places are not rewritten (signs, sidebar lines made of player names, items inside shulker boxes and
  bundles, text sent by plugins as plain strings). See [Limitations](../limitations.md).

## Bedrock players see an old version of the pack

Make sure only one Portal `.mcpack` is in Geyser's `packs/` (an old one stays there when `convert.name`
changes), then reload Geyser. Every conversion gives the pack new UUIDs, so clients download it again.

## Windows: files cannot be deleted or extracted

Some packs have very long model paths. Windows stops at 260 characters unless long paths are enabled, and a
Bedrock client on Windows keeps packs in a deep folder. Shorten the pack's folder names if
`diagnostics.txt` or the client complains about long paths.
