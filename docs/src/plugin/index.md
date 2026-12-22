---
title: Plugin
icon: lucide/plug
---

# Plugin

The Paper plugin **Portal** does the whole job on your server:

1. It fetches the Java resource pack you name (a file, a folder or an https link).
2. It converts it in the background when you run `/portal convert`, so the server keeps running.
3. It copies the Bedrock pack (items, blocks, fonts, sounds) and the item and block mappings into Geyser's
   folders.
4. It rewrites chat, titles, scoreboards, item names and other text sent to Bedrock players, so the
   converted emoji show up. Java players are never touched.

If you only need animated mobs, go straight to [Custom entities](../content/custom-entities.md).

| | Page | |
|---|---|---|
| :lucide-download: | [Installation](installation.md) | What you need and where the jars go. |
| :lucide-terminal: | [Usage](usage.md) | Paper and Geyser commands, aliases and permissions. |
| :lucide-settings: | [Configuration](configuration.md) | The settings in `config.yml`. |
| :lucide-file-cog: | [Content config](../content/config.md) | `portal.json`: what each item is on Bedrock. |
| :lucide-link: | [Geyser](geyser.md) | What is copied where, and how Geyser picks it up. |
| :lucide-armchair: | [Display entities](displays.md) | Furniture, floating blocks and item displays. |
| :lucide-bug: | [Custom entities](../content/custom-entities.md) | Convert and display animated ModelEngine or BetterModel models. |
| :lucide-life-buoy: | [Troubleshooting](troubleshooting.md) | When something does not work. |

## Quick start

1. Put `Portal-<version>.jar` (from the [releases](https://github.com/PortalMCTool/Portal/releases)) and
   the PacketEvents plugin jar in `plugins/`, next to Geyser-Spigot or Floodgate, and start the server once.
2. Save `pack.zip` in the server root, the directory you start Java from.
3. To choose a base item for a custom item, save this content config in
   `plugins/Portal/content_configs/server.json`.

    ```json
    {
      "format_version": 1,
      "items": {
        "base_item": "paper",
        "modern": {
          "example:ruby": { "base_item": "diamond" }
        }
      }
    }
    ```

4. Run `/portal convert pack.zip --config server` (or just `/portal convert pack.zip`) and wait for the report
   in chat. By default, `/portal convert ia` or `/portal convert nexo` uses that plugin's pack and metadata.
   For a merged pack, use `/portal convert pack.zip --providers ia,nexo` to read [both plugins](usage.md#providers).
   Use `/portal convert pack.zip --providers datapack` to read [datapack item metadata](configuration.md#datapacks).
5. For [display entities](displays.md), install the matching Portal-Geyser extension and require resource
   packs. Restart Geyser and reconnect to load the new files.

Can't install a plugin? See [Manual convert](../manual/index.md) for what you lose.
