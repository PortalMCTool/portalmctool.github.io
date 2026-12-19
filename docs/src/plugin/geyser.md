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

## What Portal copies

With `geyser.install: true` and a known Geyser folder, every successful conversion copies:

| From `plugins/Portal/output/` | To Geyser's folder |
|---|---|
| `<pack name>.mcpack` | `packs/<pack name>.mcpack` |
| `items_mapping.json` | `custom_mappings/portal_items.json` |
| `blocks_mapping.json` ([custom blocks](../content/blocks.md)) | `custom_mappings/portal_blocks.json` |
| `biomes_mapping.json` ([custom biomes](../content/biomes.md)) | `custom_mappings/portal_biomes.json` |
| `portal_displays.yml` (ItemsAdder or Nexo trident projectiles) | `extensions/geyserdisplayentity/Mappings/portal_displays.yml` |
| `locales/<locale>.json` ([languages](../content/languages.md)) | `locales/overrides/<locale>.json` (merged with existing manual keys) |

A successful automatic install removes Portal's previous mapping file when the new pack has no
items for that mapping. For example, converting a pack without custom trident displays removes
the previously installed `portal_displays.yml`. For `locales/overrides/`, Portal tracks its own keys in
`plugins/Portal/managed_locales.json`, so manual overrides added by an administrator are preserved while
removed Portal keys are cleaned up.

!!! note "Renaming the pack"

    The `.mcpack` is named after `convert.name`. If you change the name, the old file stays in `packs/`;
    delete it yourself so Bedrock players do not get both.

The Geyser folder is `geyser.folder` when set, else the data folder of the Geyser-Spigot plugin. When
neither is known (Geyser runs elsewhere), or `geyser.install` is `false`, the report says where the files
are and you copy them yourself.

## Loading it

Restart the server or proxy running Geyser to load all files together. To reload in place, run
`/geyser reload` and, when using GeyserDisplayEntity, `/geyserdisplayentity reload`. Custom blocks and
locale overrides are the exception: Geyser loads both when it starts, so a conversion that changed them
needs a restart. Geyser's `gameplay.enable-custom-content` must stay `true` (the default) for custom items
and blocks.

Every conversion gives the pack new random UUIDs. This is on purpose: Bedrock clients and Geyser cache a pack
by UUID and version, so a fixed UUID would show the old content after a re-conversion.

## Geyser on a proxy or standalone

Portal has to run on the Paper server, but it can still produce the files for a Geyser that runs elsewhere:
set `geyser.install: false` (or point `geyser.folder` to a shared folder) and copy the `.mcpack`,
`items_mapping.json` and `blocks_mapping.json` to that Geyser's `packs/` and `custom_mappings/`. If the output includes
`portal_displays.yml`, copy it to `extensions/geyserdisplayentity/Mappings/` on the same Geyser instance. If it
includes `locales/*.json`, copy them to `locales/overrides/` and restart Geyser.

The text rewriting only works where Portal can ask Floodgate or Geyser whether a player is on Bedrock, so
that server needs Floodgate or Geyser-Spigot.
