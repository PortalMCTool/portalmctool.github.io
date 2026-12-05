---
title: Geyser
icon: lucide/link
---

# Geyser

Geyser reads custom items from two places:

- `packs/`: Bedrock resource packs sent to Bedrock players when they join.
- `custom_mappings/`: JSON files that tell Geyser which Java item becomes which Bedrock item.

See Geyser's own pages on [resource packs](https://geysermc.org/wiki/geyser/packs) and
[custom items](https://geysermc.org/wiki/geyser/custom-items).

## What Portal copies

With `geyser.install: true` and a known Geyser folder, every successful conversion copies:

| From `plugins/Portal/output/` | To Geyser's folder |
|---|---|
| `<pack name>.mcpack` | `packs/<pack name>.mcpack` |
| `items_mapping.json` | `custom_mappings/portal_items.json` |

`custom_mappings/portal_items.json` is the only Geyser file Portal writes. When a conversion has no items
(only fonts or sounds), it is deleted so Geyser does not map items that no longer exist. Other files in `packs/` and
`custom_mappings/` are left alone.

!!! note "Renaming the pack"

    The `.mcpack` is named after `convert.name`. If you change the name, the old file stays in `packs/`;
    delete it yourself so Bedrock players do not get both.

The Geyser folder is `geyser.folder` when set, else the data folder of the Geyser-Spigot plugin. When
neither is known (Geyser runs elsewhere), or `geyser.install` is `false`, the report says where the files
are and you copy them yourself.

## Loading it

Geyser reads both folders when it starts. After a conversion run `/geyser reload` or restart the server.

Every conversion gives the pack new random UUIDs. This is on purpose: Bedrock clients and Geyser cache a pack
by UUID and version, so a fixed UUID would show the old content after a re-conversion.

## Geyser on a proxy or standalone

Portal has to run on the Paper server, but it can still produce the files for a Geyser that runs elsewhere:
set `geyser.install: false` (or point `geyser.folder` to a shared folder) and copy the `.mcpack` and
`items_mapping.json` to that Geyser's `packs/` and `custom_mappings/`.

The text rewriting only works where Portal can ask Floodgate or Geyser whether a player is on Bedrock, so
that server needs Floodgate or Geyser-Spigot.
