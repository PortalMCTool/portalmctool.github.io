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
| `build` | Compiles, tests every module and builds the plugin jar. |
| `:types:test :icon-render:test :core:test` | Tests of the library modules. |
| `:plugin-paper:test` | Tests of the plugin (config, download, conversion, font remap, text rewriting, Bedrock detection). |
| `:plugin-paper:shadowJar` | Builds `plugin-paper/build/libs/Portal-<version>.jar`, the jar a server loads. |
| `publishToMavenLocal` | Publishes `types`, `icon-render` and `core`. |
| `:core:convertPack --args="..."` | Converts a pack and checks the result. See [Command line](../manual/command-line.md). |
| `:core:renderIcon` | Draws inventory icons of vanilla models (or `--pack <zip>` models) into `output_test/` with a `sheet.png`. |
| `:core:fontCalibration` | Builds a Bedrock add-on to measure how glyph sheets are drawn in a client. |

The version is `0.1.0-SNAPSHOT` unless `-PreleaseVersion=<version>` is given. In PowerShell quote it:
`'-PreleaseVersion=0.1.0-rc.1'`.

## Tests

Tests never use the network or binary fixtures: packs, images and vanilla stand-ins are built in memory,
and downloads are served by a local HTTP server. Writer tests run `PackChecker` over their output, which
fails if any geometry, texture, animation, render controller or icon a file names is missing; add it to any
new end-to-end writer test.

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
| Test (`test.yml`) | pushes to `main`, pull requests | `./gradlew build` on Ubuntu with JDK 25; uploads test reports on failure. |
| Plugin (`plugin.yml`) | pushes to `main`, `v*` tags, pull requests touching the code | Tests and builds the plugin jar, checks its contents, uploads `portal-plugin`. A tag `vX.Y.Z` creates a GitHub release with the jar (`-` in the version makes it a prerelease). |
| Convert (`ci.yml`) | manual | Converts a pack from a link. See [GitHub Actions](../manual/github-actions.md). |

To release, push a tag such as `v0.1.0` or `v0.1.0-rc.1`.
