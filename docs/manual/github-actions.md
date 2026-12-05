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
| `vanilla_item` | `paper` | Vanilla item of every item that has none and is not named in the config. Empty means `paper`. |
| `pack_name` | `Portal Pack` | Pack name: letters, digits, spaces, `_`, `.` and `-`, up to 64 characters. |
| `pack_format` | empty | Resource pack format to read overlays for, for example `84`. Empty: the `pack_format` of the pack's `pack.mcmeta`. |
| `minecraft_version` | empty | Minecraft version, for example `1.21.4`. Empty: the version of the pack's `pack_format`, else the latest release. |
| `icon_size` | `128` | Inventory icon size, 16 to 1024. |

These are the same as the [command line options](command-line.md#options). The font options and
`--no-sounds` are not available here: fonts and [sounds](../content/sounds.md) are always converted. Namespaces to leave out go in `items.exclude` of the content config, not in a workflow input.

## Result

The artifact `bedrock-pack` (kept for 14 days) contains:

- `<pack name>.mcpack`: for Geyser's `packs/`.
- `items_mapping.json`: for Geyser's `custom_mappings/`.
- `diagnostics.txt`: every message. See [Reading the diagnostics](diagnostics.md).
- `report.txt`: the console summary.

!!! note "Private links"

    Only the part of a link (pack or config) before `?` is shown in the logs and the summary, so a signed
    link does not leak its token there. The link itself is still sent to GitHub's runner; do not use links you would not share
    with GitHub.

    In a public repository, workflow runs and their artifacts can be seen by anyone. Use a private fork for
    packs you do not want to publish.
