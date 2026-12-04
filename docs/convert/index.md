# Converting a pack

You do not need a server to convert a pack. Two ways run the same pipeline as the plugin:

| | [Command line](command-line.md) | [GitHub Actions](github-actions.md) |
|---|---|---|
| Needs | JDK 25 and a checkout of the converter | A GitHub account and a fork of the converter |
| Input | A zip or folder on your machine | A direct link to a zip |
| Output | `output_test/convert/` | The artifact `bedrock-pack` of the run |
| Extra checks | Checks that every file the pack refers to exists | Same |

Both give you:

- `<pack name>.mcpack`: copy it to Geyser's `packs/` folder.
- `items_mapping.json`: copy it to Geyser's `custom_mappings/` folder.
- `diagnostics.txt`: every message. See [Reading the diagnostics](diagnostics.md).

Then restart Geyser.

!!! note "Fonts need the plugin"

    A pack whose fonts were moved to other characters also produces `font_remap.json`. Without the
    [plugin](../server/index.md) rewriting the text for Bedrock players, those characters show Bedrock's own
    symbols instead of your emoji. See [Emoji and fonts](../concepts/fonts.md).
