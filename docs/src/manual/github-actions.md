---
title: GitHub Actions
icon: simple/githubactions
---

# GitHub Actions

The [Portal repository](https://github.com/PortalMCTool/Portal) has a manual workflow, **Convert**, that downloads a pack, converts it and gives
you the result as a download. Nothing needs to be installed.

## Run it

1. [Fork the Portal repository](https://github.com/PortalMCTool/Portal/fork) (or use your own copy of it).
2. Open **Actions**, choose **Convert**, then **Run workflow**.
3. Fill in the inputs and start it.
4. When the run finishes, its summary shows the report and a link to the artifact **`bedrock-pack`**.

## Inputs

| Input | Default | What it does |
|---|---|---|
| `pack_url` | required | Link to the pack zip. It must download the file without signing in. Dropbox and Google Drive share links are turned into direct downloads. |
| `config_url` | empty | Link to a [content config](../content/config.md) (`portal.json`), downloaded the same way; it must be a JSON object. It replaces the `portal.json` inside the pack. Empty: the pack's own, else nothing is left out or mapped. |
| `pack_name` | `Portal Pack` | Pack name: letters, digits, spaces, `_`, `.` and `-`, up to 64 characters. |
| `pack_format` | empty | Resource pack format to read overlays for, for example `84`. Empty: the `pack_format` of the pack's `pack.mcmeta`. |
| `minecraft_version` | empty | Minecraft version, for example `1.21.4`. Empty: the version of the pack's `pack_format`, else the latest release. |
| `icon_size` | `128` | Inventory icon size, 16 to 1024. |

These are the same as the [command line options](command-line.md#options). Provider names, `--overlay`, the
font options, `--no-sounds`, `--no-blocks` and `--no-languages` are not available here: fonts,
[sounds](../content/sounds.md), [blocks](../content/blocks.md) and [languages](../content/languages.md) are
always converted. Items are left out or mapped with `items.modern`, `items.legacy` and `items.base_item` of the
content config, not with a workflow input.

## Result

The artifact `bedrock-pack` (kept for 14 days) contains:

- `<pack name>.mcpack`: for Geyser's `packs/`.
- `items_mapping.json`: for Geyser's `custom_mappings/`.
- `blocks_mapping.json` (when the pack has [custom blocks](../content/blocks.md)): for Geyser's
  `custom_mappings/`.
- `locales/*.json` (when the pack has [language files](../content/languages.md)): for Geyser's
  `locales/overrides/`.
- `diagnostics.txt`: every message and the [optimizer](../content/config.md#pack-optimizer) summary when enabled. See [Reading diagnostics](diagnostics.md).
- `report.txt`: the console summary.
- `path_map.json` when the optimizer writes a debug path map.

!!! note "Private links"

    Only the part of a link (pack or config) before `?` is shown in the logs and the summary, so a signed
    link does not leak its token there. The link itself is still sent to GitHub's runner; do not use links you would not share
    with GitHub.

    In a public repository, workflow runs and their artifacts can be seen by anyone. Use a private fork for
    packs you do not want to publish.
