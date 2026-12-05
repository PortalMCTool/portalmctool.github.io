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

"Say which pack to convert", "Unknown option", "More than one pack was given"
:   The command itself is wrong; see [When the command is refused](usage.md#when-the-command-is-refused).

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

"The content config cannot be used" / "There is no content config '...'"
:   The file named by `--config` must be `plugins/Portal/content_configs/<name>.json` and be a JSON object.
    Names may use letters, digits, `_`, `-` and `.`, and cannot contain `..`. See
    [Content config](../content/config.md). A `portal.json` inside the pack that is not valid JSON stops
    the conversion the same way; name another config with `--config` to replace it.

"... is not a Minecraft version"
:   `--version` takes a release number such as `1.21.4`. Tab completion lists the known ones.

"... (--vanilla-item) is not a vanilla item of ..." / "(convert.vanilla-item) ..."
:   The vanilla item does not exist in the Minecraft version used. Check its name (`diamond_sword`, not
    `Diamond Sword`) and that it exists in that version.

Downloading vanilla assets fails
:   The server needs internet access to Mojang once per Minecraft version. You can also pass
    `--version` with a version that is already in `plugins/Portal/cache/`.

The wrong Minecraft version or overlays are used
:   The version comes from the `pack_format` in the pack's `pack.mcmeta`, which some packs set wrong. The
    second line of the report says which version was used and why; pass `--version` to choose it.

"Nothing could be converted"
:   The pack has no item, font or sound that can be mapped. Check the messages: an item outside the `minecraft`
    namespace whose vanilla item in the content config is wrong is skipped, and `items.exclude` of the content
    config may leave out the items you wanted.

## Items are missing on Bedrock

1. Did Geyser reload? Run `/geyser reload` or restart.
2. Is the item in `diagnostics.txt`? Search for its id. Common reasons:
    - "is not a vanilla item": fix `vanilla_item` of that item in the content config, or `--vanilla-item`.
    - It is in a namespace the content config excludes.
    - "items.map.<id> matches no item of the pack": the id is not the file under `assets/<namespace>/items/`.
    - Its model uses something Bedrock or Geyser cannot express (see [Reading diagnostics](../manual/diagnostics.md)).
3. Is `custom_mappings/portal_items.json` in Geyser's folder? If `geyser.install` is off, copy it yourself.

## Emoji show as other symbols or boxes on Bedrock

- `text.rewrite` must be `true`, and `/portal status` must say "Text rewriting for Bedrock players: on".
- Floodgate or Geyser-Spigot must be on the same server, or no player counts as Bedrock. The console warns
  "Neither Floodgate nor Geyser is loaded" in that case.
- The Bedrock player must have accepted the resource pack.
- Some places are not rewritten (signs, sidebar lines made of player names, items inside shulker boxes and
  bundles, text sent by plugins as plain strings). See [Limitations](../limitations.md).

## Sounds do not play on Bedrock

- `convert.sounds` must be `true`, and the report must have a `Sounds:` line.
- Search `diagnostics.txt` for the sound's name. Common reasons:
    - "a vanilla sound that Geyser plays with a built-in Bedrock sound": the Bedrock client plays this one
      by itself, so no pack can change it.
    - "does not exist": the audio file is missing from the pack.
    - "already defines with other sounds": the pack changes two vanilla sounds that Geyser plays as the same
      Bedrock sound, and only the first is kept.
- A new sound with a namespace (`myserver:boom`) is not confirmed to play on Bedrock yet. See the
  [sound limitations](../content/sounds.md#limitations).

## Bedrock players see an old version of the pack

Make sure only one Portal `.mcpack` is in Geyser's `packs/` (an old one stays there when `convert.name`
changes), then reload Geyser. Every conversion gives the pack new UUIDs, so clients download it again.

## Windows: files cannot be deleted or extracted

Some packs have very long model paths. Windows stops at 260 characters unless long paths are enabled, and a
Bedrock client on Windows keeps packs in a deep folder. Shorten the pack's folder names if
`diagnostics.txt` or the client complains about long paths.
