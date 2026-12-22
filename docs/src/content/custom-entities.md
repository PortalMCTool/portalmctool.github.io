---
title: Custom entities
icon: lucide/bug
---

# Custom entities

Use **ModelEngine** or **BetterModel** on Paper to spawn and control a model. Portal converts its
Blockbench `.bbmodel` file into a Bedrock resource pack. When a Bedrock player sees the model,
Portal-Geyser shows it as a single custom entity and Bedrock plays the animations from the pack.
The Java server keeps control of movement, hitboxes, seats and interactions.

For furniture, floating items or custom tridents, see [Display entities](../plugin/displays.md).

## Convert your first model

1. [Install Portal and PacketEvents](../plugin/installation.md) on Paper alongside the engine you use.
   Check that the engine can already show the model to a Java player. Paper needs Geyser-Spigot
   or Floodgate to identify Bedrock players.
2. Put the matching `Portal-Geyser-<version>.jar` in the `extensions/` folder on the host running
   Geyser. Remove GeyserDisplayEntity from that instance if present. It disables Portal-Geyser.
3. In Geyser's `config.yml`, merge these settings into the existing `gameplay` section.

    ```yaml
    gameplay:
      enable-custom-content: true
      force-resource-packs: true
    ```

4. Start **Paper** and convert your resource pack with `portal.admin`, adding the provider of your engine.
   For example `/portal convert ia -p meg`, or list it once in
   [`providers`](../plugin/configuration.md#providers) in `config.yml`.

    | Engine | Input folder | Provider | Short name |
    |---|---|---|---|
    | ModelEngine | `plugins/ModelEngine/blueprints/` | `modelengine` | `meg` |
    | BetterModel | `plugins/BetterModel/models/` | `bettermodel` | `bm` |

    ```yaml title="Merge into plugins/Portal/config.yml"
    providers: [meg, bm]
    ```

5. Check the converted entity count and the install message. With automatic installation off, copy the
   `.mcpack` and mappings as described on the [Geyser](../plugin/geyser.md) page.
6. If Geyser runs on the Paper server, **restart that server**. If they run separately,
   **restart the Geyser host**; Paper reads the new models when the conversion ends.
   Reconnect from Bedrock, spawn the model through your engine as usual and
   [check the Geyser status](#check-the-result). Until Geyser restarts, a model you changed
   falls back to its displays.

For example, save `wolf.bbmodel` in `plugins/BetterModel/models/` and run `/pt c pack.zip -p bm`.
The pack gets the Bedrock identifier `portal:bm_wolf`. Keep using the engine's original name `wolf`
to spawn it.

A conversion always needs a resource pack. If your server has no other one, set `convert.source` to the
pack the engine builds, such as ModelEngine's `resource pack.zip` or BetterModel's `build.zip`.

## Where the files go

Models travel in the same pack as everything else, in `plugins/Portal/output/`. Each conversion rebuilds
them, so convert again with the same providers after changing a model, and leave no engine out: a pack
converted without `meg` or `bm` has no models of that engine.

**Keep the unpacked `pack/` folder on Paper.** Portal reads it when the engine starts, when you reload
Portal and after a conversion. Portal-Geyser reads the model catalog and assets directly from the
`.mcpack`.

The Bedrock identifier is the file name in lower case, with `_` for runs of other characters. When two
file names give the same identifier, such as `fire-dragon` and `fire_dragon`, or a name has no `a-z` or
`0-9`, Portal adds a short suffix. Two files with the same name in different folders are both skipped,
because the engine cannot tell them apart.

## Bone items

The engines also put one item per bone into their Java resource pack. Bedrock needs those items only when
a model [falls back to displays](../limitations.md#custom-entities).
[`convert.custom-entity.bone-items`](../plugin/configuration.md#custom-entity) decides what happens to the
bones of models that converted.

| Value | Bone items | Fallback |
|---|---|---|
| `convert` | Converted like any other item, with a drawn inventory icon. | Works. |
| `no-icon` (default) | Converted, showing a vanilla icon in inventories. | Works. |
| `skip` | Left out of the pack and mapping, which makes both smaller. | None. The model is invisible where Bedrock cannot show it as an entity, though it can still be hit. |

With `skip`, a player does not see a model they wear themselves, such as a disguise or a cosmetic:
Portal keeps their own view on displays. `skip` also needs a matching Portal-Geyser JAR, which hides the
bones that have no item.

BetterModel's other items, such as player limbs, are not bones of a model. `no-icon` and `skip` both keep
them and give them a vanilla icon.
## Check the result

Run **`/ptg status`** on Geyser with `portalgeyser.status` while a Bedrock player is near the model.
The three numbers answer different questions.

| Counter | Meaning | If zero |
|---|---|---|
| Registered custom entities | Model IDs Geyser registered at startup | Check the local `.mcpack` files in `packs/`, then restart Geyser. |
| Sessions with verified custom entities | Connections with at least one verified model, out of all tracked connections | Require packs, check for unreadable or conflicting packs and reconnect. |
| Active custom entities | Models currently shown across those connections | Spawn a model in view. Check the Paper adapter, player detection and matching output on both hosts. |

Two Bedrock players looking at the same mob can contribute two active entities.
On Paper, `/pt status` reports the custom entity settings and the last conversion.

## What Bedrock can show

- **Models.** Use Blockbench format 4.x or 5.x with textured cubes. Embed PNGs or use paths
  relative to the `.bbmodel` file that stay inside its configured folder. Meshes and rescaled
  cubes are unsupported. Portal leaves the `hitbox` group out of the visible geometry.
- **Hits.** Players attack the engine's original hitbox. When the engine marks the mob as hurt,
  Portal-Geyser sends a hurt event to the Bedrock model for the red flash. This visual effect
  adds no extra damage or hitbox.
- **Animation.** Use numeric position, rotation and scale keyframes with linear or Catmull-Rom
  interpolation. Portal supports loop, once and hold. It can play two compatible clips together.
  If more clips overlap, it prioritizes supported tracks. Effect tracks are ignored.
- **Appearance.** Portal synchronizes scale, tint and changes in bone visibility. A replaced item
  such as a weapon can still use its own [item display](../plugin/displays.md). The rest of the model can
  remain a single entity. See [limits and fallback](../limitations.md#custom-entities).

## Troubleshooting

Start with `plugins/Portal/output/diagnostics.txt`.
For problems after joining, check the Paper and Geyser consoles.

| Message or symptom | What to do |
|---|---|
| No custom entities in the report | Check that `meg` or `bm` is in `providers` or `-p`, and that `convert.custom-entity.enabled` is `true`. Look for `Skipped custom entity` and the reason next to each filename. |
| `Ambiguous custom entity` | Give the files distinct names. The engine also needs a unique name for each model. |
| `Skipped native clip` | Check the named animation for expressions, custom timing or unsupported interpolation. Other valid clips can still play. |
| Attacks miss the model | Check the engine's hitbox on Java and look for hitbox warnings in the engine log. Changing Portal's visual scale leaves the hitbox unchanged. |
| The mob takes damage without flashing | Use matching Paper and Geyser JARs. Check that the engine enables the hurt effect for that model. A red base tint alone cannot trigger it. |
| `has no verified Portal pack` on Paper | Check the output folder for the current mode. Convert again, keep the unpacked files and reload Portal on Paper. |
| `missing or incompatible pack` | Install the archive from the same conversion as Paper's unpacked files. Remove outdated copies, restart Geyser and reconnect. |
| `uses displays` | Read the reason in the Paper log. A custom pivot or a bone that Portal cannot hide independently can require display rendering. |
| Works on Java only behind a proxy | Verify that Paper identifies the player through Floodgate or Geyser-Spigot and that the proxy passes `portal:models` messages in both directions. |
