---
title: Reading diagnostics
icon: lucide/file-search
---

# Reading diagnostics

A problem in the pack never stops a conversion: the file or item is skipped and a message is written to
`diagnostics.txt`. Only a missing or invalid `pack.mcmeta` stops it.

Each line is:

```text
[LEVEL] location: message
```

`INFO`
:   Something notable; nothing was lost.

`WARNING`
:   Something was skipped or approximated. The result may be incomplete.

`ERROR`
:   A requested piece of work could not be done, for example a `base_item` in the content config that does
    not exist.

The location is usually a file in the pack or an item id, so search for the item you are missing.

## Warnings that are expected

Large server packs produce many warnings. These are normal and not bugs in Portal:

Static special model or omitted bundle selection
:   Portal keeps drawable layers and uses a static appearance for supported special renderers.
    The selected item inside a bundle depends on live inventory state.
    See [Item models](../content/items/index.md#composite-and-special-models).

Unsupported property
:   The definition switches on something Geyser cannot test. The branches that depend on it are skipped.

A variant without predicates for a `minecraft` model
:   Geyser rejects a custom item that would replace a vanilla item with no condition, so it is skipped.

`paletted_permutations` / missing trim sprites
:   Check that the base texture, palette key and material palette exist. The two palettes must
    contain the same number of pixels. Check the Minecraft version when using vanilla palettes.

Invalid ids such as `lk:lk:item/x`
:   The pack refers to an id the game would reject too.

No visible icon / falls back to the first texture
:   The model is drawn outside the inventory slot (ModelEngine bones are placed far from the centre), so its
    first texture is used as the icon.

Glyph lost texels / left out / did not fit
:   See [Fonts & Emoji](../content/fonts.md). Menu backgrounds and very large pictures in fonts are left out
    on purpose.

"... which Geyser also plays for N other vanilla sounds ..." (info)
:   Replacing this Bedrock sound also changes those vanilla sounds on Bedrock.

"... uses the sound '...', which is a vanilla file and not part of the pack" (info)
:   Vanilla audio is not copied, so that entry of the sound is left out.

## Warnings worth acting on

`Java lettering`
:   For [HEX colours and Vietnamese text](../content/hex.md), check the selected Java version
    if the converter reports missing glyphs. If fewer than eight colour sets fit, Portal keeps
    only the white set. With no free pages, it skips the feature. Check existing glyph sheets
    and [reserved pages](../plugin/configuration.md#font-hex) before converting again.

"... is not a vanilla item of ..."
:   The vanilla item named for an item (`base_item` of a `items.modern` entry, `items.base_item`, or a
    provider) does not exist in the Minecraft version used, so the item is skipped. Fix the name in the
    [content config](../content/config.md).

"items.modern.... matches no item of the pack" / "items.legacy...."
:   An entry in the content config has a key that is not an item (or override) of the pack: use the file
    under `assets/<namespace>/items/`, for example `example:gems/ruby`.

Unknown keys or values in the content config
:   Typos in `portal.json` are reported and skipped. See [Mistakes it reports](../content/config.md#mistakes-it-reports).

"The pack declares no pack format that is known"
:   `pack.mcmeta` has no `pack_format` Portal knows, so the latest release is used. Pass `--version` if that is
    not right.

Texture cannot be loaded
:   A texture is missing or not a valid PNG; the placeholder is used. Fix the pack.

Armor warnings
:   "Armor item without 'equipment' in the content config: only its item icon is converted" means the item is
    armor but no `equipment` entry was given. "No equipment asset ..." / "has no 'humanoid' layer" /
    "Texture not found: ..." mean the armor cannot be drawn; the mapping keeps `minecraft:equippable` and
    `max_stack_size`. See [Armor](../content/items/armor.md).

"Cannot read ..." (a provider YAML)
:   The ItemsAdder or Nexo config file is not valid YAML; its armor entries are skipped.

Model parent loop, missing model
:   The pack refers to models that do not exist or refer to themselves.

"Nested more than 256 levels", "takes too long to match", "nested too deeply", "expands to more than 10000
entries", "through too many other events", "layers are too large to combine"
:   Portal limits how far it follows one file, so a broken or hostile pack cannot stall the server. That part
    is skipped or simplified; check the file named in the line.

"The sound file ... does not exist" / "cannot be read"
:   A `sounds.json` names an audio file the pack does not have. Fix the name or add the `.ogg` file.

"... already defines with other sounds; this one is skipped"
:   The pack changes two vanilla sounds that Geyser plays as the same Bedrock sound, in different ways. Only
    the first is kept. See [Sounds](../content/sounds.md#limitations).
