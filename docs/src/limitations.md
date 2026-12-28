---
title: Limitations
icon: lucide/triangle-alert
---

# Limitations

Portal is early software. This page lists what is not done, and what is done but not yet verified.

## Not verified yet

!!! warning

    - Pack checks verify references and identifiers. Client rendering still varies with the pack
      and device. Check large sprites, hand positions and icons on the devices you support.
    - The plugin has converted a pack on Paper 1.21.11. Folia support still needs testing on a live server.
    - Test [accented letters and gradients](content/hex.md#test-in-chat) on the Bedrock devices you
      support. Pack checks verify glyph pixels, but the client controls text size and spacing.
    - The rotation of elements turned around the Y axis follows Blockbench's Bedrock export; if such parts
      look mirrored on Bedrock, please report it.
    - Converted sounds have not been played in a client yet. It is not known whether Bedrock plays a new
      sound whose name has a namespace (`myserver:boom`). See [Sounds](content/sounds.md#limitations).
    - Converted blocks have not been placed in a client yet. The direction of block rotations, of culling on a
      rotated block, and of the east and west faces come from Bedrock's documentation. See
      [Blocks](content/blocks.md#limitations).

## Display entities

[Portal-Geyser](plugin/displays.md) covers Java item and block displays. Block displays are visual
only. Fluids are hidden and block entity details such as sign text and banner patterns are unavailable.

For connectable furniture, the server supplies the neighbour state. A corner can keep an extra armrest
until another chair is placed. Compare the same placement on Java and Bedrock before diagnosing the cause.

## Custom entities

[Custom entities](content/custom-entities.md) require the Paper plugin, a supported engine and
Portal-Geyser. The converted pack contains the model assets needed for native rendering.
For **display fallback**, the player also needs a [full display pack](plugin/displays.md#choose-a-mode)
and any relevant item mappings. If a required bone item is missing, that part can disappear, so
[`bone-items: skip`](content/custom-entities.md#bone-items) gives up the fallback.

- **Engine behavior.** The ModelEngine adapter targets R4.2.0. A custom pivot or non-uniform
  scale can force display rendering. BetterModel supports general entity and dummy models.
  Player skins, limbs and viewer-specific animation overrides keep their original displays.
  For either engine, other viewers can see a player's model while the player keeps their own view.
- **Animation.** Portal converts up to 256 clips per model and plays up to two compatible clips at once.
  A skipped clip can leave the model in its default pose if no other supported clip is playing.
  Bake expressions and custom timing into numeric keyframes before conversion.
- **Bone visibility.** The first 48 bones with cubes can be hidden independently. A larger model can
  still render. Changing an item or hiding a bone outside those slots can return it to display rendering.
- **Size and counts.** Each `.bbmodel` can be up to 24 MiB. Geyser can register up to 4,096 distinct
  custom model IDs. Each viewer can track up to 128 instances, with up to 512 visual item displays
  per instance and 4,096 in total. These counts include the Java displays hidden by native rendering.

## Providers

Portal converts one pack per run. It can read [ItemsAdder, Nexo and datapack metadata](plugin/usage.md#providers)
for that pack. Only an ItemsAdder source also reads `contents/*/resourcepack` folders.
The [datapack provider](plugin/configuration.md#datapacks) reads static item metadata from recipes,
loot tables (including `item_modifier` references within the selected datapacks) and
[literal items in functions](content/config.md#provider-configs). It skips command macros,
runtime lookups, unresolved modifier references and conditional loot changes that affect item models,
custom model data or equipment.
Portal never executes commands or evaluates whether an `execute` condition is true.
Recipes, world generation and other gameplay mechanics stay on the Java server.
Other item plugins (Oraxen...) are not read: convert their pack as a
plain resource pack with a [content config](content/config.md). A [manual conversion](manual/index.md) has
no provider hooks at all.

## Not converted

- Entities, shaders and GUI textures, and vanilla blocks retextured without a new block state
  file. Also armor for baby mobs. Only items,
  custom blocks, fonts, [tooltips](content/tooltips.md), languages, sounds, armor on the body and the pack icon are converted. See [Armor](#armor).
- For custom blocks, Portal uses the first model in a random selection and skips blockstate rotations
  outside multiples of 90 degrees or models larger than Bedrock allows. Light emission must come from
  the vanilla state, a provider or the content config. See [Blocks](content/blocks.md#limitations).
- Vanilla audio files and sound subtitles. See [Sounds](content/sounds.md#limitations).
- Live bundle selections, dynamic special-renderer data and conditions Geyser cannot test.
  See [Item models](content/items/index.md#composite-and-special-models) for static fallbacks.
- Arbitrary `builtin/entity` models without a supported special renderer.
- Tint sources of items such as potion colours. See [Dye](content/items/armor.md#dye) for `minecraft:dye`,
  and [Blocks](content/blocks.md#tint) for the grass, foliage and water colours of blocks.
- Non-chest GUI backgrounds (anvils, furnaces, crafting tables) and chest menus assembled from multiple layered background glyphs in one title. [Chest backgrounds](content/fonts.md#chest-backgrounds) are detected heuristically and can be overridden or disabled in `portal.json`.
- TrueType and unihex fonts, characters above `U+FFFF`.

## Armor

Armor is drawn on the player or a supported mob when the content config gives the item an `equipment`
entry or a provider adds one.

- [Custom elytra wings](content/items/armor.md#elytra) require Portal-Geyser and use undyed colours.
- custom Java trim patterns on worn armor. See [Armor trims](content/items/armor.md#armor-trims).
- body armor for types other than adult wolves, horses, zombie horses, llamas and trader llamas;
- layers that use the player's own texture.

The item itself still converts (model, icon, mapping) when the armor cannot be drawn. See
[Armor](content/items/armor.md).

## Behaves differently from Java

- `custom_model_data` is matched exactly on Bedrock, Java matches the last value reached. See
  [Items](content/items/index.md#differences-from-java-to-know-about).
- Overrides that use only `damage` are skipped.
- Glyphs sit 1 pixel to the right; whole lines cannot be shifted up or down; texture detail finer than a
  screen pixel is lost with `pixel` scaling. See [Fonts & Emoji](content/fonts.md).
- [HEX gradients](content/hex.md) use a limited palette. Nearby steps can share a colour.
  Portal can substitute white Vietnamese letters in outgoing messages. Native colours and
  client-side input can still use Bedrock's smaller Unicode font.
- 3D icons are clipped to the slot like on Java, so models placed far from the centre fall back to a texture.
- A changed vanilla sound replaces the Bedrock sound, also for the other vanilla sounds Geyser plays as that
  sound, and its vanilla files are not kept (Java's `"replace": false` adds to them). The volume slider of a
  sound is guessed from its name. See [Sounds](content/sounds.md#limitations).
- With `convert.player-animations` on, the first-person swing fix overrides a vanilla animation for **every**
  attachable, including vanilla armor, not only custom items. Its author describes the effect on vanilla armor
  as small.

## Server side

- Not rewritten: text sent as plain strings outside supported packets, and nested containers deeper than
  4 levels.
- Text typed by Bedrock players is not mapped back.
- Folia is supported (`folia-supported: true` using Paper's region schedulers), though not yet verified on
  a live Folia server. Proxies (Velocity, BungeeCord) are not supported: the plugin runs on the Paper or
  Folia server that has Geyser-Spigot or Floodgate.
- Geyser is not reloaded automatically after a conversion, and nothing converts on its own: run
  `/portal convert` when the pack changes.
- A very large pack needs much memory, and the plugin converts inside the server. In a test, a 19 MB pack
  with about 20,000 item variants needed a Java heap of about 1.5 GB for the conversion alone. See
  [The conversion fails](plugin/troubleshooting.md#the-conversion-fails).
- The Minecraft version comes from the pack's `pack_format`. A pack that declares the wrong format is
  converted for the wrong version unless you pass `--version`.

## Paths on Windows

Some packs have long model paths. Windows clients can fail to extract files whose full path passes 260
characters. The command line reports files with more than 100 characters inside the pack.
Enable the [pack optimizer](content/config.md#pack-optimizer) to shorten generated paths.
