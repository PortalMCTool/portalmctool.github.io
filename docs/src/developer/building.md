---
title: Building and testing
icon: lucide/hammer
---

# Building and testing

## Requirements

- **JDK 25** (Temurin 25 is used). Every module compiles with `--release 21`, so the jars run on Java 21.
- The Gradle wrapper (9.9.3) is included; no Gradle install is needed.

If `JAVA_HOME` is not set, set it for the shell first:

=== "Windows (PowerShell)"

    ```powershell
    $env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-25.0.5.10002-hotspot'
    .\gradlew.bat build
    ```

=== "Linux / macOS"

    ```bash
    export JAVA_HOME=/path/to/jdk-25
    ./gradlew build
    ```

## Tasks

| Task | What it does |
|---|---|
| `build` | Compiles and tests every module and builds both the Paper plugin and the Geyser extension. |
| `:shared:test :icon-render:test :core:test` | Tests of the library modules, including the custom entity protocol. |
| `:plugin-paper:test` | Tests of the plugin (config, download, conversion, font remap, text rewriting, Bedrock detection). |
| `:plugin-paper:shadowJar` | Builds `plugin-paper/build/libs/Portal-<version>.jar`, the jar a server loads. |
| `:extension-geyser:test :extension-geyser:jar` | Tests the Geyser extension and builds `extension-geyser/build/libs/Portal-Geyser-<version>.jar`. |
| `:extension-geyser:checkDisplayRegistry` | Checks both display entities, state updates and conflict handling offline. Supply `-PdisplayPack=path/to/portal_pack.mcpack` to check the generated pack and `-PgeyserJar=path/to/Geyser-Spigot.jar` to test a specific build. |
| `:extension-geyser:checkNativeRegistry` | Generates a model pack and Paper payload, then checks Geyser registration, pack selection, model updates and display restoration offline. |
| `publishToMavenLocal` | Publishes `shared`, `icon-render` and `core`. |
| `:core:convertPack --args="..."` | Converts a pack and checks the result. See [Command line](../manual/command-line.md). |
| `:core:previewNativeModels --args="--modelengine blueprints --bettermodel models"` | Builds a preview archive under `output_test/native/` from one or both local model folders. Paths start at the repository root. |
| `:core:renderIcon` | Draws inventory icons of vanilla models (or `--pack <zip>` models) into `output_test/` with a `sheet.png`. |
| `:core:fontCalibration` | Builds a Bedrock add-on to measure how glyph sheets are drawn in a client. |

The version is `0.1.0-SNAPSHOT` unless `-PreleaseVersion=<version>` is given. In PowerShell quote it:
`'-PreleaseVersion=0.1.0-rc.1'`.

## Tests

Both registry checks live in `extension-geyser/src/test/java/`. Each runs in its own JVM because
Geyser freezes its registry during initialization. Run them explicitly alongside the unit tests.

```powershell
.\gradlew.bat :extension-geyser:test :extension-geyser:checkDisplayRegistry :extension-geyser:checkNativeRegistry
```

Tests never use the network or binary fixtures: packs, images and vanilla stand-ins are built in memory,
and downloads are served by a local HTTP server. Writer tests run `PackChecker` over their output, which
fails if any geometry, texture, animation, render controller or icon a file names is missing; add it to any
new end-to-end writer test.

Writer tests also check sounds: every sound a definition names must exist, and no audio file may be
copied without a definition. They check blocks too: every state of `blocks_mapping.json` must be a state of
the bundled table, and its geometry, culling rules, material instances and terrain textures must exist.

Appearance cannot be unit tested: after touching the icon renderer, run `:core:renderIcon` and look at
`output_test/sheet.png`.

## Conventions

- Source level is Java 21: do not use unnamed variables (`_`); name them `ignored`.
- Bad input is a `Diagnostics` warning, not an exception.
- Keep module boundaries: `plugin-paper` must not depend on `icon-render`.
- Give new `AutoCloseable` test fixtures a separate builder (Eclipse/VS Code report a resource leak on calls
  chained on a freshly created closeable).
- New files carry `SPDX-License-Identifier: GPL-3.0-or-later`.

## CI

| Workflow | Runs on | What it does |
|---|---|---|
| Test (`test.yml`) | pushes to `main`, pull requests, manual runs | Runs `./gradlew build` on Ubuntu with JDK 25 and uploads test reports on failure. |
| [Plugin](https://github.com/PortalMCTool/Portal/actions/workflows/plugin.yml) (`plugin.yml`) | pushes to `main`, `v*` tags, pull requests touching either module or shared code, manual runs | Tests both modules, checks the JARs and uploads `portal-plugin` (Paper) and `portal-geyser` (Geyser). Version tags publish both JARs in one release. A hyphen in the version marks a prerelease. |
| Convert (`ci.yml`) | manual | Converts a pack from a link. See [GitHub Actions](../manual/github-actions.md). |
| Update data (`update-data.yml`) | every Monday, manual | Regenerates the data files (see below) and opens or updates a pull request on the branch `data/update` when they changed. |

To release, push a tag such as `v0.1.0` or `v0.1.0-rc.1`.

### Skip builds on main

Put a marker in the subject or body of the **last commit** pushed to `main`. For example,
`Update the data scripts [skip plugin]` runs Test and skips the Plugin job that uploads both JARs.

| Marker | Test | Plugin |
|---|---|---|
| `[skip test]` | Skipped | Runs, including the Paper and Geyser tests |
| `[skip plugin]` | Runs | Skipped |
| `[skip workflow]` | Skipped | Skipped |

GitHub still lists the runs with the selected jobs marked as skipped. These markers are case-insensitive
and have no effect on pull requests, release tags, scheduled runs or manual runs.

GitHub also supports [`[skip ci]` for pushes and pull requests](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/skip-workflow-runs).
Avoid it on pull requests with required checks because pending checks can block a merge.

## Data files

Three files in `core/src/main/resources/dev/portal/core/` follow data from other projects. They are generated by scripts in
`scripts/`; do not edit them by hand.

| File | Script | Source | Holds |
|---|---|---|---|
| `pack/pack_formats.json` | `update_pack_formats.py` | [misode/mcmeta](https://github.com/misode/mcmeta) | Resource pack format → last Minecraft release. Picks the version of a pack. |
| `sound/geyser_sounds.json` | `update_sound_mappings.py` | [GeyserMC/mappings](https://github.com/GeyserMC/mappings) (MIT) | What Geyser plays for each vanilla sound. Names the [converted sounds](../content/sounds.md). |
| `block/java_blocks.json` | `update_block_states.py` | [misode/mcmeta](https://github.com/misode/mcmeta) | Every block of the latest release with its state properties. The states [custom blocks](../content/blocks.md) may name. |

The scripts need Python 3.9 or newer and nothing else. Each one refuses data that looks broken (an entry would
disappear, or far too few sounds or blocks), so a bad download never replaces a good file.

```sh
python scripts/update_pack_formats.py            # rewrite the file when the data changed
python scripts/update_sound_mappings.py --check  # change nothing; exit code 1 when the file is out of date
python -m unittest discover -s scripts/tests     # tests of the scripts
```

The **Update data** workflow runs all three every Monday. When a file changed it runs the full build with the new
data, pushes one commit to the branch `data/update` and opens a pull request that lists the changes (or
updates the one already open). Review and merge it like any other pull request. If one script fails, the
other is still handled and the run is marked as failed.

!!! note "Setting it up in a fork"

    The workflow needs **Settings > Actions > General > Allow GitHub Actions to create and approve pull
    requests** to be on. GitHub pauses scheduled workflows in a repository with no activity for 60 days.
