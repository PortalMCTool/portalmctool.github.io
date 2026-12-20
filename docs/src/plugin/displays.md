---
title: Display entities
icon: lucide/armchair
---

# Display entities

Portal-Geyser renders Java `item_display` and `block_display` entities for Bedrock players.
Use it for furniture, floating items, display blocks and projectiles such as custom tridents.
The Java server still decides which entities exist, where they move and how players interact with them.

!!! warning "Already using GeyserDisplayEntity (GDE)?"

    [Migrate from GDE](display-migration.md) before enabling Portal-Geyser. If Geyser loads both JARs,
    **the entire Portal-Geyser extension disables itself**, including its crossbow and elytra features.
    The Portal plugin on Paper is separate.

## Install on a new server

1. Install [Portal on Paper](installation.md) and put the matching `Portal-Geyser-<version>.jar` in
   `extensions/` under **the Geyser instance players connect to**. Use the same release or workflow run
   for both JARs. On a proxy or standalone setup the extension goes on that host.
2. In Geyser's `config.yml`, enable custom content and require resource packs. Portal skips displays
   for a player if it cannot verify that the required pack is in that player's pack selection.
3. In `plugins/Portal/config.yml`, keep `geyser.display-mode: portal`. Use `/portal reload` after
   changing this file. No extra JVM flags are needed.
4. Convert your pack. Use `/portal convert nexo` for Nexo, `/portal convert ia` for ItemsAdder, or
   `/portal convert packs/merged.zip --providers nexo,ia` for a ZIP containing both sets of assets.
   [Providers](usage.md#providers) supply metadata for the models in that pack.
5. Check the conversion report. If Portal only saved the files, install the pack and its
   [matching mappings](geyser.md#what-portal-copies) together. The converter leaves extension JAR
   installation to you.
6. Restart the host running Geyser and reconnect from Bedrock. Accept the new resource pack.

```yaml title="Geyser config.yml · merge into the existing gameplay section"
gameplay:
  enable-custom-content: true
  force-resource-packs: true
```

```yaml title="plugins/Portal/config.yml · Geyser-Spigot on the same server"
geyser:
  display-mode: portal
  install: true
  folder: ""
```

For a remote Geyser with no shared folder, set `install: false` and follow
[Geyser on a proxy or standalone](geyser.md#geyser-on-a-proxy-or-standalone).

## Choose a mode

Set `geyser.display-mode` on Paper, `--displays` on the [command line](../manual/command-line.md#options),
or the top-level [`displays` field](../content/config.md#display-resources) in `portal.json`.

| Mode | When to use it | Output |
|---|---|---|
| `portal` or `auto` | Default for most packs | Includes the shared display resources when conversion produces item variants or block states. |
| `full` | You need a base pack even without custom items or blocks | Always includes the shared resources. Useful for vanilla displays. |
| `overlay` | Another pack in the same player's selection already supplies a compatible base | Includes the model table for converted items or blocks. Omits the shared resources. |
| `gde` | You are keeping GDE and its resource pack | Uses legacy bindings and can generate `portal_displays.yml` for mapped projectiles. Leave Portal-Geyser uninstalled. |
| `off` | This pack should supply no display resources | Omits both the Portal display table and legacy display mappings. |

A full pack contains `portal/displays.tsv` and the shared entity, model, texture, animation and render
controller files. Keep the table inside the archive. For overlays, use separate item identifiers and
attachable paths. Portal hides conflicting models. Install each pack and its mapping under distinct
filenames so one install cannot replace the other.

## Check the result

Run these commands in game with permission to summon entities. The sword and the log should float
three blocks toward positive Z. The log lies along the X axis. Use **one** log command for your Java version.

```text title="Item display"
/minecraft:summon minecraft:item_display ~-1 ~1 ~3 {Tags:["portal_wiki_check"],item:{id:"minecraft:iron_sword",count:1}}
```

=== "Java 26.3"

    ```text
    /minecraft:summon minecraft:block_display ~1 ~1 ~3 {Tags:["portal_wiki_check"],block_state:{id:"minecraft:oak_log",properties:{axis:"x"}}}
    ```

=== "Java 1.21.x through 26.2"

    ```text
    /minecraft:summon minecraft:block_display ~1 ~1 ~3 {Tags:["portal_wiki_check"],block_state:{Name:"minecraft:oak_log",Properties:{axis:"x"}}}
    ```

Remove only the nearby test displays when finished.

```text
/minecraft:kill @e[type=minecraft:item_display,tag=portal_wiki_check,distance=..8]
/minecraft:kill @e[type=minecraft:block_display,tag=portal_wiki_check,distance=..8]
```

If both appear, try a custom item. If a vanilla sword works but a chair is missing, start with the
[custom item mapping](#troubleshooting) and the provider used at conversion.

## What players see

- **Items.** The display context selects the model and pose. Portal follows translation, the two
  rotations, scale, interpolation and billboard mode. A displayed block item rotates around its centre.
  Profile heads can show a player's skin.
- **Blocks.** A block display uses the Java block corner as its pivot and the block state mapped for
  that viewer. It adds no world block or collision. Directional logs, straight stairs and slabs use
  pose corrections. Fluids and invisible states such as air and barriers are hidden. A chest or banner
  uses the block item's appearance. The display has no block entity data for lid animation or patterns.
- **Nexo furniture.** For a connectable chair, Portal reads the state sent by the server and selects
  the single, left, right, straight, inner or outer model. Nexo controls neighbour updates, seats and
  hitboxes. If an armrest stays after making a corner, compare the same placement on Java.
- **Tridents.** The Nexo provider maps the thrown paper model separately from the held trident and
  corrects the tilt of its `HEAD` pose. ItemsAdder uses the original trident stack and display rotation.
  Reconvert with the relevant provider after changing a projectile model.

This feature covers Java display entities. It does not import native animated mobs from ModelEngine or
BetterModel. See [Limitations](../limitations.md#display-entities).

## Override an item pose

Optional rules live in `extensions/portal/display-overrides.yml` under Geyser's data folder.
This example raises only the paper item with the Java model `nexo:arm_chair` by a quarter block.
Replace the model ID with the value your server actually sends.

```yaml title="extensions/portal/display-overrides.yml"
mappings:
  chair:
    type: minecraft:paper
    item_model: nexo:arm_chair
    options:
      y-offset: 0.25
```

Use `item_model` for a Java model, `item-identifier` for the mapped Bedrock identifier, or
`model-data` for a numeric custom model data value. Give each rule a unique selector.
Use `general` for defaults. Options include `hand`, `y-offset`, `vanilla-scale`,
`vanilla-scale-multiplier`, `rotation` and `translation`. Vectors use `[x, y, z]`.
The local file uses Portal coordinates. The [legacy importer](display-migration.md#imported-settings)
converts GDE coordinates when reading old rules.

Run **`/portalgeyser reload`** on the Geyser host with permission `portalgeyser.reload`.
Check the Geyser log for the result. A rejected override file leaves the last working rules in use.
A successful reload updates active displays. Use `/portal reload` for Paper settings.
Restart Geyser and reconnect for a changed extension, pack, registry or mapping.

## Troubleshooting

| Symptom or log message | What to check |
|---|---|
| `GeyserDisplayEntity conflicts with Portal` | Stop Geyser and [choose one renderer](display-migration.md). Renaming a JAR while keeping its `.jar` extension leaves it loadable. |
| `Cannot claim display identifiers or Java translators` | Check for another extension claiming the same displays. Resolve the conflict and restart Geyser. |
| Both test entities are invisible | Verify that Portal-Geyser loaded, packs are required and the player received a full Portal pack. Check for an optional, unreadable or unverified pack. For a URL pack, ensure Geyser has a readable local copy. |
| `Missing full Portal pack` | Install a matching full pack before the overlay, or convert a single pack with `portal` or `full`. |
| Incompatible schema, identifiers or rig | Rebuild the base and overlays with the same converter version as the extension. Move obsolete copies out of `packs/` and reconnect. |
| Vanilla displays work but a custom item is missing | Match `items_mapping.json` to the same conversion as the pack. Check the provider and item model. Portal can hide unmapped paper carriers. For custom blocks check `blocks_mapping.json`. |
| `Incomplete legacy display import` | Inspect `extensions/portal/display-import-report.txt` and `display-load-report.txt` for skipped fields or duplicate selectors. |
| Old test models appear | Check the Geyser log for legacy probe mode. Set `enabled=false` in `extensions/portal/display-probe.properties` and restart. |
