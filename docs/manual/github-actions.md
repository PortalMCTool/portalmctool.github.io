---
title: GitHub Actions
icon: simple/githubactions
---

# GitHub Actions

The [converter repository](https://github.com/PortalMCTool/converter) has a manual workflow, **Convert**, that downloads a pack, converts it and gives
you the result as a download. Nothing needs to be installed.

## Run it

1. [Fork the converter repository](https://github.com/PortalMCTool/converter/fork) (or use your own copy of it).
2. Open **Actions**, choose **Convert**, then **Run workflow**.
3. Fill in the inputs and start it.
4. When the run finishes, its summary shows the report and a link to the artifact **`bedrock-pack`**.

## Inputs

| Input | Default | What it does |
|---|---|---|
| `pack_url` | required | Link to the pack zip. It must download the file without signing in. Dropbox and Google Drive share links are turned into direct downloads. |
| `vanilla_item` | `paper` | Vanilla item for items outside the `minecraft` namespace. Empty skips them. |
| `exclude` | `modelengine` | Namespaces to leave out, comma separated. `none` keeps everything. |
| `pack_name` | `Portal Pack` | Pack name: letters, digits, spaces, `_`, `.` and `-`, up to 64 characters. |
| `pack_format` | empty | Resource pack format to read overlays for, for example `84`. Empty uses the newest known. |
| `minecraft_version` | empty | Vanilla version, for example `1.21.4`. Empty uses the version of `pack_format`, else the latest release. |
| `icon_size` | `128` | Inventory icon size, 16 to 1024. |

These are the same as the [command line options](command-line.md#options). Per-item `--map` and the font
options are not available here.

## Result

The artifact `bedrock-pack` (kept for 14 days) contains:

- `<pack name>.mcpack`: for Geyser's `packs/`.
- `items_mapping.json`: for Geyser's `custom_mappings/`.
- `diagnostics.txt`: every message. See [Reading the diagnostics](diagnostics.md).
- `report.txt`: the console summary.

!!! note "Private links"

    Only the part of the link before `?` is shown in the logs and the summary, so a signed link does not leak
    its token there. The link itself is still sent to GitHub's runner; do not use links you would not share
    with GitHub.

    In a public repository, workflow runs and their artifacts can be seen by anyone. Use a private fork for
    packs you do not want to publish.
