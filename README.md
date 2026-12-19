<div align="center">
  <a href="https://portalmctool.github.io/">
    <img src="https://portalmctool.github.io/assets/logo.png" alt="Portal logo" width="120" height="120">
  </a>

<h3>Portal website</h3>

<p>
  <b>Project overview, web editor and documentation for Portal</b><br>
  Convert Java resource packs to Bedrock packs for Geyser
</p>

[![Docs](https://github.com/PortalMCTool/portalmctool.github.io/actions/workflows/docs.yml/badge.svg)](https://github.com/PortalMCTool/portalmctool.github.io/actions/workflows/docs.yml)
[![Website](https://img.shields.io/badge/website-online-brightgreen)](https://portalmctool.github.io/)
[![Discord](https://img.shields.io/badge/Discord-Join-5865F2?logo=discord&logoColor=white)](https://discord.gg/jMHvPAZstD)
[![Built with Zensical](https://img.shields.io/badge/built_with-Zensical-7C3AED)](https://zensical.org)
[![License](https://img.shields.io/badge/license-GPL--3.0--or--later-blue)](LICENSE)

</div>

## Project layout

- `docs/` contains the Zensical project. Edit pages and assets in `docs/src/`.
- `index.html` is the project homepage.
- `assets/` contains the shared Portal logo, homepage illustration and feature icons. The build copies this folder to `build/assets/`.
- `editor/` contains the Vite, Lit and TypeScript app served at [`/editor/`](https://portalmctool.github.io/editor/).
  - `src/assets/` holds editor-specific images. The logo and other shared artwork live in the site's top-level `assets/`.
  - `src/styles/index.css` loads the shared theme, base styles, start screen, workspace and biome styles in order.
  - `src/app.ts` connects the editor features and handles navigation.
  - `src/project/` opens packs and handles file I/O. `src/config/` manages mapping rules, JSON editing and undo history.
  - `src/catalog/` builds the searchable gallery. `src/inspector/` handles entry editing and item and block previews.
  - `src/biomes/` and `src/fonts/` contain the controls and previews specific to each feature.
  - `src/ui/` provides shared Lit components, form controls and icons.
  - `test/` contains the editor's Node.js tests.
- `build/` contains the generated site published by GitHub Pages.

## Build the site

Install [uv](https://docs.astral.sh/uv/) and [Node.js](https://nodejs.org/) 24 or newer, then run the following command from the repository root. On Windows, use Git Bash.

```sh
sh build.sh
```

The script installs locked dependencies, tests the editor and replaces `build/` once both projects build. Serve that directory to preview the complete site at <http://localhost:8000/>.

```sh
python -m http.server 8000 --directory build
```

## Develop the editor

```sh
cd editor
npm ci
npm run dev
```

Open the local `/editor/` URL printed by Vite. Drop in a `.portal` archive from the [plugin](docs/src/plugin/usage.md#portal-export) or [CLI](docs/src/manual/command-line.md#editor-archive). Everything runs in the browser. Export JSON downloads a new `portal.json` and leaves the archive unchanged.

## Edit the documentation

For live reload while writing pages, run the development server from the docs project. The preview loads the shared logo from the published website.

```sh
cd docs
uv run --locked python -m zensical serve
```
