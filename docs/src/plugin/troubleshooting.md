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

"No pack to convert", "Unknown option", "More than one pack was given"
:   The command itself is wrong; see [When the command is refused](usage.md#when-the-command-is-refused).

"The pack '...' does not exist"
:   Relative paths start in the server's working directory. If the ZIP is inside the Portal plugin
    folder, use `/portal convert plugins/Portal/pack.zip`. Check the path printed in the error.

"Only https links are accepted"
:   Use an `https://` link.

"failed: HTTP 403" or "is not a zip file"
:   The link opens a web page or asks for a login. Use a direct download link. Dropbox and Google Drive
    share links are converted automatically, but the file must be shared with anyone who has the link.

"more than download.max-size-mb"
:   Raise `download.max-size-mb`, or put the pack on the server and use a path.

"OutOfMemoryError", or "Pack validation failed: Failed parsing JSON source"
:   The Java heap is too small for the pack. Give the server more memory (`-Xmx`), leave out items you do not
    need with `exclude` in the [content config](../content/config.md), or convert on another machine with the
    [command line](../manual/command-line.md) or [GitHub Actions](../manual/github-actions.md).

"The pack cannot be read"
:   `pack.mcmeta` is missing or invalid. It must be at the root of the zip, not inside a folder in it.

"The content config cannot be used" / "There is no content config '...'"
:   The file named by `-c` must be `plugins/Portal/content_configs/<name>.json` and be a JSON object.
    Names may use letters, digits, `_`, `-` and `.`, and cannot contain `..`. See
    [Content config](../content/config.md). A `portal.json` inside the pack that is not valid JSON stops
    the conversion the same way; name another config with `-c` to replace it.

"... is not a Minecraft version"
:   `-v` takes a release number such as `1.21.4`. Tab completion lists the known ones.

"... is not a vanilla item of ..."
:   A `base_item` (in `items.modern`, `items.base_item` or from a provider) does not exist in the Minecraft
    version used. Check its name (`diamond_sword`, not `Diamond Sword`) and that it exists in that version.

Downloading vanilla assets fails
:   The server needs internet access to Mojang once per Minecraft version. You can also pass
    `-v` with a version that is already in `plugins/Portal/cache/`.

The wrong Minecraft version or overlays are used
:   The version comes from the `pack_format` in the pack's `pack.mcmeta`, which some packs set wrong. The
    second line of the report says which version was used and why; pass `-v` to choose it.

"Nothing could be converted"
:   The pack has no item, font or sound that can be mapped. Check the messages: an item outside the `minecraft`
    namespace whose `base_item` in the content config is wrong is skipped, and `items.modern` or `items.legacy`
    of the content config may leave out the items you wanted.

## Furniture or display entities are missing

Try the [sword and log check](displays.md#check-the-result). If both are invisible, check the
Geyser console for an extension conflict, an optional pack or a missing full pack. If only custom
items are missing, compare the installed pack and mappings with the same conversion output.
See [Display troubleshooting](displays.md#troubleshooting) for specific messages.

## A custom entity is missing

Read `plugins/Portal/output/diagnostics.txt`: it says when `meg` or `bm` was left out of the conversion
or a model was skipped. If the conversion included the model, run `/ptg status` on
Geyser with a Bedrock player near the model. [Check the counters](../content/custom-entities.md#check-the-result)
to narrow the problem down to registration, pack selection or the live model.
See [custom entity messages](../content/custom-entities.md#troubleshooting) for specific fixes.

## Items are missing on Bedrock

1. Did Geyser reload? Run `/geyser reload` or restart.
2. Is the item in `diagnostics.txt`? Search for its id. Common reasons:
    - "is not a vanilla item": fix `base_item` of that item in the content config.
    - It is left out by an entry of the content config (`exclude`).
    - "items.modern.<pattern> matches no item of the pack" or "items.legacy...": the key is not an id (or
      override) of the pack.
    - Its model uses something Bedrock or Geyser cannot express (see [Reading diagnostics](../manual/diagnostics.md)).
3. Is `custom_mappings/portal_items.json` in Geyser's folder? If `geyser.install` is off, copy it yourself.

## Armor does not show on the player

1. Does the item's content config entry have `equipment`? Without it the report warns "Armor item without
   'equipment' in the content config: only its item icon is converted".
2. Does `equipment.asset` exist? It is `assets/<namespace>/equipment/<id>.json` (or
   `models/equipment/` for 1.21.2–1.21.3), in the pack or vanilla. "No equipment asset ..." says it was
   not found.
3. Check the layer name. Use `humanoid` for head, chest and feet, `humanoid_leggings` for legs,
   and `wings` for [elytra](../content/items/armor.md#elytra). For custom wings, check that
   Portal-Geyser logs `Loaded elytra textures` for the pack and that only one pack overrides the elytra.
4. Does the layer texture exist? Search `diagnostics.txt` for "Texture not found". With ItemsAdder, run
   `/iazip` to regenerate its pack, then convert again: Portal also looks under
   `entity/equipment/<layer>/` when the name is bare.
5. Is `equipment.slot` right (`head`, `chest`, `legs`, `feet`)? Mob armor uses `body` and a
   [mob equipment layer](../content/items/armor.md#mob-armor).
6. Did the report have an `Armor: n` line? Without it, no item was drawn on the body.
7. The mapping keeps `minecraft:equippable` and `max_stack_size: 1` even when the texture is missing, so the
   item can be worn but is invisible.

## Emoji show as other symbols or boxes on Bedrock

- `text.rewrite` must be `true`, and `/portal status` must say "Text rewriting for Bedrock players: on".
- The remap in use is `plugins/Portal/font_remap.json`; `/portal status` shows it. After changing it,
  convert again, or copy `output/font_remap.json` there and run `/portal reload`.
- Floodgate or Geyser-Spigot must be on the same server, or no player counts as Bedrock. The console warns
  "Neither Floodgate nor Geyser is loaded" in that case.
- The Bedrock player must have accepted the resource pack.
- Some places are not rewritten (text sent by plugins as plain strings outside supported packets, or
  containers nested deeper than 4 levels). See [Limitations](../limitations.md).

## HEX colours or Vietnamese accents look wrong { #hex-text }

Start with the [plain, single-colour and gradient tests](../content/hex.md#test-in-chat)
on a Bedrock connection. If emoji work but these tests fail, check the extra requirements for HEX.

1. Run `/portal status` and check that text rewriting is on. Check
   [`convert.fonts.hex.enabled`](configuration.md#font-hex) and make sure
   [`text.hex.channels`](configuration.md#hex-channels) includes `chat`.
2. Look for `Java lettering` in the conversion report and `diagnostics.txt`. Missing vanilla
   glyphs, disabled remapping or too few [free pages](../content/hex.md#capacity) can prevent
   colour sets from being generated.
3. Check that Geyser-Spigot runs on the same Paper server and has the matching Portal-Geyser
   extension loaded. Set `gameplay.force-resource-packs: true` in Geyser's `config.yml`.
   Floodgate alone can identify a player but cannot verify the font pages.
4. Use the `.mcpack` and `font_remap.json` from the same conversion. Paper checks the pack UUID and
   every HEX page for each player. An unreadable pack, a duplicate pack UUID or a page shared with
   another selected pack can stop HEX rewriting. Reserve conflicting pages before converting again.
5. Restart Geyser and reconnect. If a previous pack replaced the Bedrock font, remove that copy
   from Geyser's selection. Test the received message, since the input box uses the client's font.

If only some gradient steps look identical, [reserve their RGB values](../content/hex.md#exact-colours)
and convert again. Check that the source plugin sends coloured text components in `minecraft:default`.

## Sounds do not play on Bedrock

- `convert.sounds` must be `true`, and the report must have a `Sounds:` line.
- Search `diagnostics.txt` for the sound's name. Common reasons:
    - "does not exist": the audio file is missing from the pack.
    - "already defines with other sounds": the pack changes two vanilla sounds that Geyser plays as the same
      Bedrock sound, and only the first is kept.
- A new sound with a namespace (`myserver:boom`) is not confirmed to play on Bedrock yet. See the
  [sound limitations](../content/sounds.md#limitations).

## All items have the same tooltip

- Check the namespace and path of the item's [tooltip style](../content/tooltips.md). For
  `example:rare/ice`, look for `assets/example/textures/gui/sprites/tooltip/rare/ice_frame.png`.
- Check the tooltip count in `/portal status`, the `tooltip_styles` entries in
  `plugins/Portal/font_remap.json` and the `text.rewrite` setting. Named styles need visible lore.
- Reconnect with the matching Bedrock pack and test without other inventory UI packs.

## Every texture is magenta and black

That is the placeholder for a texture Portal could not read. Search `diagnostics.txt` for "Texture not found"
or "could not be decoded" to see which ones. ItemsAdder's `zip.protect-file-from-unzip` breaks the checksums
of every PNG in its generated pack (the game ignores them, Java's image reader does not). Current Portal
builds repair those files; if every texture of an ItemsAdder pack turns into the placeholder, update the
plugin.

## Custom blocks look vanilla on Bedrock

1. Did Geyser restart? It registers custom blocks when it starts; `/geyser reload` is not enough for them.
2. `convert.blocks` must be `true`, and the report must count block states. Is
   `custom_mappings/portal_blocks.json` in Geyser's folder? If `geyser.install` is off, copy
   `output/blocks_mapping.json` there yourself.
3. Geyser's `gameplay.enable-custom-content` must be `true`. Geyser's console names a block whose mapping it
   refused ("Error in registering blocks for custom mapping file").
4. Search `diagnostics.txt` for `blockstates/<block>.json`. Common reasons:
    - "not a block of Minecraft ...": the pack's file names a block of another release.
    - "x and y must be multiples of 90" means at least one model has an unsupported blockstate angle.
      Check the `x` and `y` values of each part. Different parts can use different angles.
    - "Bedrock cannot show this block model": the model is larger than Bedrock allows.
5. A state the pack shows like vanilla stays vanilla. See [Blocks](../content/blocks.md#which-states-are-converted).

## Bedrock players see an old version of the pack

Make sure only one Portal `.mcpack` is in Geyser's `packs/` (an old one stays there when `convert.name`
changes), then reload Geyser. Every conversion gives the pack new UUIDs, so clients download it again.

## Windows: files cannot be deleted or extracted

Some packs have very long model paths. Windows stops at 260 characters unless long paths are enabled, and a
Bedrock client on Windows keeps packs in a deep folder. Shorten the pack's folder names if
`diagnostics.txt` or the client complains about long paths.
