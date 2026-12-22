---
title: Geyser
icon: lucide/link
---

# Geyser

Geyser reads custom items and blocks from two places:

- `packs/`: Bedrock resource packs sent to Bedrock players when they join.
- `custom_mappings/`: JSON files that tell Geyser which Java item or block state becomes which Bedrock item
  or block.

See Geyser's own pages on [resource packs](https://geysermc.org/wiki/geyser/packs),
[custom items](https://geysermc.org/wiki/geyser/custom-items) and
[custom blocks](https://geysermc.org/wiki/geyser/custom-blocks).

For [display entities](displays.md) and [custom entities](../content/custom-entities.md), put the matching
Portal-Geyser JAR in `extensions/` and require resource packs.

## What Portal copies

With `geyser.install: true` and a known Geyser folder, `/portal convert` installs the following files.

| From `plugins/Portal/output/` | To Geyser's folder |
|---|---|
| `<pack name>.mcpack` | `packs/<pack name>.mcpack` |
| `items_mapping.json` | `custom_mappings/portal_items.json` |
| `blocks_mapping.json` ([custom blocks](../content/blocks.md)) | `custom_mappings/portal_blocks.json` |
| `biomes_mapping.json` ([custom biomes](../content/biomes.md)) | `custom_mappings/portal_biomes.json` |
| `locales/<locale>.json` ([languages](../content/languages.md)) | `locales/overrides/<locale>.json` (merged with existing manual keys) |

Automatic installation removes the previous Portal item, block or biome mapping if that output
is absent from the new conversion. The display table travels inside the pack.

`/portal entity` copies only the [selected engine's archive](../content/custom-entities.md#where-the-files-go)
to `packs/`. The model catalog is inside the archive at `portal/custom-entities.json`.
Existing mappings, locales and the font remap stay in place.

For `locales/overrides/`, Portal tracks its own keys in
`plugins/Portal/managed_locales.json`, so manual overrides added by an administrator are preserved while
removed Portal keys are cleaned up.

!!! note "Renaming the pack"

    The `.mcpack` is named after `convert.name`. If you change the name, the old file stays in `packs/`;
    delete it yourself so Bedrock players do not get both.

The Geyser folder is `geyser.folder` when set, else the data folder of the Geyser-Spigot plugin. When
neither is known (Geyser runs elsewhere), or `geyser.install` is `false`, the report says where the files
are and you copy them yourself.

## Loading it

Restart the server or proxy running Geyser and reconnect after installing the pack, mappings or
extension. Keep `gameplay.enable-custom-content` enabled for custom items and blocks.
For [display overrides](displays.md#override-an-item-pose) alone, use `/portalgeyser reload` on Geyser.

Every conversion gives the pack new random UUIDs. This is on purpose: Bedrock clients and Geyser cache a pack
by UUID and version, so a fixed UUID would show the old content after a re-conversion.

## Geyser on a proxy or standalone

Portal has to run on the Paper server, but it can still produce the files for a Geyser that runs elsewhere:
set `geyser.install: false` and copy the files in the [table above](#what-portal-copies) to the
Geyser host. Use the destination names in the table and merge locale keys with any manual overrides.
If `geyser.folder` points to a shared Geyser data folder, automatic installation is also possible.
Install Portal-Geyser on the proxy or standalone host for displays and custom entities.
For separate entity packs, copy the `.mcpack` from `output-entity/<engine>/` to `packs/`.
Keep the unpacked model files on Paper and run `/portal reload` there after conversion.
Restart the Geyser host and reconnect.

Both text rewriting and custom entities need Floodgate or Geyser-Spigot on Paper to identify
Bedrock players. For custom entities the proxy must also pass `portal:models` messages both ways.
