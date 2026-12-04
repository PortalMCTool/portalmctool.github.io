# Server admins

The Paper plugin **Portal** does the whole job on your server:

1. It fetches your Java resource pack (a file, a folder or an https link).
2. It converts it in the background when you run `/portal convert`, so the server keeps running.
3. It copies the Bedrock pack and the item mapping into Geyser's folders.
4. It rewrites chat, titles, scoreboards, item names and other text sent to Bedrock players, so the
   converted emoji show up. Java players are never touched.

Follow the pages in order the first time:

1. [Install](install.md): what you need and where the jars go.
2. [Configuration](configuration.md): every setting in `config.yml`.
3. [Commands](commands.md): `/portal convert`, `reload` and `status`.
4. [Geyser](geyser.md): what is copied where, and how Geyser picks it up.
5. [Troubleshooting](troubleshooting.md): when something does not work.

## Quick start

1. Put `Portal-<version>.jar` and the PacketEvents plugin jar in `plugins/`, next to Geyser-Spigot or
   Floodgate, and start the server once.
2. Copy your pack to `plugins/Portal/pack.zip` and set it in `plugins/Portal/config.yml`:

    ```yaml
    pack:
      source: "pack.zip"
    ```

3. Run `/portal reload`, then `/portal convert`, and wait for the report in chat.
4. Run `/geyser reload` (or restart) so Geyser loads the new pack and mapping.
