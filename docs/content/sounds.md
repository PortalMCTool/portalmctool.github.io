---
title: Sounds
icon: lucide/volume-2
---

# Sounds

Packs add new sounds (a gun shot, a music track, a menu click) and change vanilla ones (a different
glass break). Portal turns the pack's `sounds.json` files into Bedrock sound definitions and copies the audio
files into the Bedrock pack. It is on by default; turn it off with `convert.sounds: false` in
[`config.yml`](../plugin/configuration.md#convert) or `--no-sounds` on the
[command line](../manual/command-line.md#options).

Sounds need nothing from the server at play time, so they work the same with the plugin and with a
[manual conversion](../manual/index.md).

## How a sound reaches a Bedrock player

When a Java server plays a sound, Geyser does not pass the Java name on as it is. It looks the sound up in its
own table first, and that decides what Portal has to write:

| The pack's sound | What Geyser does | What Portal writes |
|---|---|---|
| A **new sound**, unknown to Geyser (`example:boom`) | Plays it under its Java name. | A Bedrock sound with that name. For a new sound in the `minecraft` namespace, without `minecraft:`. |
| A **vanilla sound** Geyser maps to a Bedrock sound (`block.glass.break`) | Plays the Bedrock sound (`random.glass`). | The Bedrock sound (`random.glass`) with the pack's audio. |
| A **vanilla sound** the Bedrock client plays by itself (74 of them) | Tells the client to play its own sound. | Nothing: a pack cannot change it. A warning names it. |

Portal ships a copy of Geyser's table. It is refreshed automatically when Geyser changes it, and the
[command line](../manual/command-line.md#output) prints which copy was used.

## What is kept

- **Volume, pitch, weight and streaming** of each sound are kept. When a sound plays, one of its files is
  picked at random by weight, as on Java.
- **Distance**: `attenuation_distance` becomes the distance at which the Bedrock sound can be heard.
- **Stereo files** are not placed in the world, as on Java.
- **A sound that plays another sound** (`"type": "event"`) gets the files of that sound, with the same odds.
- **Pitch**: Geyser plays some vanilla sounds at another pitch. Portal corrects for it, so a replaced sound
  plays at the pitch the pack asks for.
- **Category**: Bedrock puts every sound under a volume slider, but a Java `sounds.json` has none. Portal takes
  it from the first word of the name: `music`, `record`, `ui`, `weather`, `block`, else `neutral`.

Audio files are copied from `assets/<namespace>/sounds/<path>.ogg` to `sounds/<namespace>/<path>.ogg` in
the Bedrock pack. Each file is copied once, however many sounds use it.

## Limitations

- **Some vanilla sounds cannot be replaced.** Geyser has the Bedrock client play 74 vanilla sounds by itself;
  no resource pack can change those. Each one the pack changes is a warning.
- **One Bedrock sound, several vanilla sounds.** Geyser plays several vanilla sounds as the same Bedrock
  sound (`block.glass.step` and `block.stone.step` both play `step.stone`). Replacing one replaces it for all
  of them; an info in `diagnostics.txt` lists the others. If the pack changes two of them in different ways,
  the first is kept and the other is skipped with a warning.
- **Vanilla audio is not copied.** A pack that adds its files to a vanilla sound (no `"replace": true`) has
  the vanilla files replaced on Bedrock, not added to. A sound that names a vanilla file or a vanilla sound
  event loses that entry.
- **Subtitles** are not converted. The category is a guess from the name.
- Missing files, names with spaces or `..`, and values the game would reject are skipped with a warning.
- **Not tried in a Bedrock client yet.** In particular, it is not known yet whether Bedrock plays a sound
  whose name has a namespace (`example:boom`). See [Trying it](#trying-it).

## Trying it

A [command line](../manual/command-line.md) conversion writes `sound_test.txt` next to the result, with two
commands for each sound (up to 100):

```text
/playsound example:boom @s
/playsound example:boom master @s
```

Run the first one in a Bedrock world that has the pack, and the second on your server with Geyser. If
Bedrock plays none of the names with a namespace, please
[open an issue](https://github.com/PortalMCTool/Portal/issues).
