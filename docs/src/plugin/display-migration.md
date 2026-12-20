---
title: Migrate from GDE
icon: lucide/replace
---

# Migrate from GeyserDisplayEntity

Choose **one** display renderer per Geyser instance. If you need to keep GeyserDisplayEntity (GDE),
set `geyser.display-mode: gde` on Paper, keep GDE's pack and JAR, and leave Portal-Geyser out of
`extensions/`. Only `gde` mode manages GDE's `Mappings/portal_displays.yml` during automatic installation.

To switch to Portal-Geyser, first try the procedure on a copy of the server. The paths below are
relative to the Geyser data folder unless stated otherwise.

## Prepare the files

1. Save the current Paper and Geyser configuration, active font remap, locale ownership file, JARs,
   packs, pack order and mappings. Record the versions and keep a copy outside the server directories.
2. On Paper, set `geyser.install: false` and `geyser.display-mode: portal`. Run `/portal reload`
   and convert with the same source and providers as before. Use `full` for a vanilla-only base.
   This stages the Geyser files in `plugins/Portal/output/`. Paper can still activate a new font remap.
3. Check `diagnostics.txt`. Keep the whole output folder together, including `display-bundle.json`.
   Use the matching Portal-Geyser JAR. A CLI conversion or overlay alone does not produce this
   Paper migration bundle.

## Preview the switch

Run [display_migration.py](https://github.com/PortalMCTool/Portal/blob/main/scripts/display_migration.py)
from the Portal repository with Python 3.11 or newer. The example uses a shared server directory.
Replace the paths and JAR name. On a separate proxy or standalone host, copy the bundle there first.

```sh
python scripts/display_migration.py --geyser server/plugins/Geyser-Spigot --bundle server/plugins/Portal/output --extension staging/Portal-Geyser.jar --retire-pack GeyserDisplayEntityPack.mcpack
```

The default is a dry run. Read the JSON report for extension versions, pack UUIDs, hashes, file
changes and override keys to review. The sorted filename list is an inventory. Keep your actual pack
order configuration. The script leaves that configuration unchanged.

- Use `--retire-pack` only for the exact filename of a separate GDE pack. Omit it if none is installed.
  A mixed pack needs manual separation so unrelated assets survive.
- If you want the tool to manage the local Paper remap and locale ownership, add
  `--paper server/plugins/Portal` to **every** command, including rollback. Otherwise it manages
  Geyser locale ownership in `extensions/portal/managed_locales.json`.
- Resolve missing mappings, mismatched hashes, duplicate pack UUIDs or an incompatible rig before
  applying. Reconvert the complete bundle if its files came from different runs.

## Apply while stopped

Stop Geyser and any Paper instance whose files the tool will change. `--stopped` is your confirmation.
Use a new private backup directory outside the server folders. The backup can contain sensitive config.

```sh
python scripts/display_migration.py --geyser server/plugins/Geyser-Spigot --bundle server/plugins/Portal/output --extension staging/Portal-Geyser.jar --retire-pack GeyserDisplayEntityPack.mcpack --apply --stopped --backup backups/before-portal
```

The tool saves the inventory and `migration.json`, retires the GDE extension and selected GDE pack,
and installs the verified Portal files. It leaves `extensions/geyserdisplayentity/` in place for import.
Keep the backup for rollback.

**Manual alternative.** With Geyser stopped, move the GDE JAR and its separate display pack outside
the load directories. Keep the GDE data folder. Put the matching Portal-Geyser JAR in `extensions/`
and install the [pack, mappings and locales](geyser.md#what-portal-copies) from one conversion.
Preserve unrelated packs and locale keys. Avoid leaving duplicate mappings from an earlier manual install.

## Imported settings

On first pack load, Portal-Geyser reads `extensions/geyserdisplayentity/config.yml` and YAML files
in its `Mappings/` directory. When it imports data it saves `extensions/portal/display-imported.yml`.
Later loads use this snapshot. Editing the old GDE files after import will not update the snapshot.

1. Start Geyser with [required resource packs](displays.md#install-on-a-new-server).
2. Check `extensions/portal/display-import-report.txt` for unsupported fields, duplicate rules and
   selectors. Later loads can write `display-load-report.txt`. Review custom rotations, offsets and
   hidden items. Portal recognises its old generated trident offset so it does not apply the lift twice.
3. Put adjustments in [`display-overrides.yml`](displays.md#override-an-item-pose) and run
   `/portalgeyser reload`. Leave the original GDE files intact.
4. Join with a fresh Bedrock client or a client without the old pack cached. Check the
   [two test displays](displays.md#check-the-result), then a custom item from your own pack.
   Restore `geyser.install: true` only if you want future conversions to publish to that Geyser folder.

## Roll back

Stop the affected hosts. Use the same data folder paths and backup as the original apply.

```sh
python scripts/display_migration.py --geyser server/plugins/Geyser-Spigot --rollback --stopped --backup backups/before-portal
```

Rollback restores the files recorded as changed by the script. If a target was edited after the switch,
the tool stops before overwriting it. Save later edits separately and compare them with `migration.json`.
Restore any settings you changed yourself, including Paper's original display mode, remap and pack order.

For a manual rollback, restore the JARs, packs, mappings and configuration from your own backup as one
set. Ensure only the original renderer is active. Restart Geyser, reconnect and repeat the same checks.
