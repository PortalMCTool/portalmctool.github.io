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

4. Start **Paper** and run the command for your engine with `portal.admin`. Each command scans the
   corresponding folder and its subfolders. You can use either spelling in the table.

    | Engine | Default input folder | Command | Short form |
    |---|---|---|---|
    | ModelEngine | `plugins/ModelEngine/blueprints/` | `/portal entity modelengine` | `/pt e meg` |
    | BetterModel | `plugins/BetterModel/models/` | `/portal entity bettermodel` | `/pt e bm` |

5. Check the converted entity count and the install message. If you use both engines, wait for the
   first conversion to finish before starting the second. With automatic installation off, copy
   each generated `.mcpack` into Geyser's `packs/` folder.
6. If Geyser runs on the Paper server, **restart that server**. If they run separately,
   **restart the Geyser host**; Paper reads the new models when the conversion ends.
   Reconnect from Bedrock, spawn the model through your engine as usual and
   [check the Geyser status](#check-the-result). Until Geyser restarts, a model you changed
   falls back to its displays.

For example, save `wolf.bbmodel` in `plugins/BetterModel/models/` and run `/pt e bm`.
Portal writes `portal_pack_bettermodel.mcpack` with the Bedrock identifier `portal:bm_wolf`.
Keep using the engine's original name `wolf` to spawn it. The conversion command only builds the pack.

## Where the files go

Portal uses separate packs by default. You can convert one engine without a Java resource pack
or a previous `/portal convert` run. This leaves your item mappings, locales and font remap intact.

| Under `plugins/Portal/` on Paper | Default file to install in Geyser's `packs/` |
|---|---|
| `output-entity/modelengine/` | `portal_pack_modelengine.mcpack` |
| `output-entity/bettermodel/` | `portal_pack_bettermodel.mcpack` |

Each output folder also contains `diagnostics.txt` and an unpacked `pack/` directory.
**Keep the unpacked folder on Paper.** Portal reads it when the engine starts, when you reload Portal
and after a conversion that writes it.
Portal-Geyser reads the model catalog and assets directly from the `.mcpack`.
If you change [`convert.name`](../plugin/configuration.md#convert), the filenames change too.

### Include models in the main pack

Set [`custom-entity.include-in-pack`](../plugin/configuration.md#custom-entity) to `true`, run
`/portal reload`, then run your usual conversion, for example `/pt c ia`. Portal reads both
configured engines and writes the models into the main pack in `plugins/Portal/output/`.
In this mode Paper reads models from `output/pack/`. Rebuild with `/portal convert` after
changing a model. The separate `/portal entity` commands still write to `output-entity/`, which Paper
does not read in this mode; the command tells you so.

When switching modes, move obsolete copies out of Geyser's `packs/` folder. Two packs with
different assets for the same model ID prevent that model from loading. Follow the same
restart and reconnect steps after each update.

## Check the result

Run **`/ptg status`** on Geyser with `portalgeyser.status` while a Bedrock player is near the model.
The three numbers answer different questions.

| Counter | Meaning | If zero |
|---|---|---|
| Registered custom entities | Model IDs Geyser registered at startup | Check the local `.mcpack` files in `packs/`, then restart Geyser. |
| Sessions with verified custom entities | Connections with at least one verified model, out of all tracked connections | Require packs, check for unreadable or conflicting packs and reconnect. |
| Active custom entities | Models currently shown across those connections | Spawn a model in view. Check the Paper adapter, player detection and matching output on both hosts. |

Two Bedrock players looking at the same mob can contribute two active entities.
On Paper, `/pt status` reports the selected conversion mode and the last conversion.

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

Start with `diagnostics.txt` in the [output folder](#where-the-files-go) for your conversion.
For problems after joining, check the Paper and Geyser consoles.

| Message or symptom | What to do |
|---|---|
| `No usable custom entities` | Check the configured folders for `.bbmodel` files. Look for `Skipped custom entity` and the reason next to each filename. |
| `Ambiguous custom entity` | Give the files distinct names or set [output aliases](../plugin/configuration.md#custom-entity). The engine also needs a unique name for each model. |
| `Skipped native clip` | Check the named animation for expressions, custom timing or unsupported interpolation. Other valid clips can still play. |
| Attacks miss the model | Check the engine's hitbox on Java and look for hitbox warnings in the engine log. Changing Portal's visual scale leaves the hitbox unchanged. |
| The mob takes damage without flashing | Use matching Paper and Geyser JARs. Check that the engine enables the hurt effect for that model. A red base tint alone cannot trigger it. |
| `has no verified Portal pack` on Paper | Check the output folder for the current mode. Convert again, keep the unpacked files and reload Portal on Paper. |
| `missing or incompatible pack` | Install the archive from the same conversion as Paper's unpacked files. Remove outdated copies, restart Geyser and reconnect. |
| `uses displays` | Read the reason in the Paper log. A custom pivot or a bone that Portal cannot hide independently can require display rendering. |
| Works on Java only behind a proxy | Verify that Paper identifies the player through Floodgate or Geyser-Spigot and that the proxy passes `portal:models` messages in both directions. |
