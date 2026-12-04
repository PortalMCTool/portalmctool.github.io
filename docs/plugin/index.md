---
title: Plugin
icon: lucide/plug
---

# Plugin

The Paper plugin **Portal** does the whole job on your server:

1. It fetches your Java resource pack (a file, a folder or an https link).
2. It converts it in the background when you run `/portal convert`, so the server keeps running.
3. It copies the Bedrock pack and the item mapping into Geyser's folders.
4. It rewrites chat, titles, scoreboards, item names and other text sent to Bedrock players, so the
   converted emoji show up. Java players are never touched.

Follow the pages in order the first time:

| | Page | |
|---|---|---|
| :lucide-download: | [Installation](installation.md) | What you need and where the jars go. |
| :lucide-terminal: | [Usage](usage.md) | `/portal convert`, `reload` and `status`. |
| :lucide-settings: | [Configuration](configuration.md) | Every setting in `config.yml`. |
| :lucide-link: | [Geyser](geyser.md) | What is copied where, and how Geyser picks it up. |
| :lucide-life-buoy: | [Troubleshooting](troubleshooting.md) | When something does not work. |

## Quick start

1. Put `Portal-<version>.jar` (from the [releases](https://github.com/PortalMCTool/converter/releases)) and
   the PacketEvents plugin jar in `plugins/`, next to Geyser-Spigot or Floodgate, and start the server once.
2. Copy your pack to `plugins/Portal/pack.zip` and set it in `plugins/Portal/config.yml`:

    ```yaml
    pack:
      source: "pack.zip"
    ```

3. Run `/portal reload`, then `/portal convert`, and wait for the report in chat.
4. Run `/geyser reload` (or restart) so Geyser loads the new pack and mapping.

Can't install a plugin? See [Manual convert](../manual/index.md) for what you lose.
