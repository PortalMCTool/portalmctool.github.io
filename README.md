<div align="center">
  <a href="https://portalmctool.github.io/">
    <img src="https://portalmctool.github.io/assets/logo.png" alt="Portal logo" width="120" height="120">
  </a>

<h3>Portal website</h3>

<p>
  <b>Project overview and documentation for Portal</b><br>
  Convert Java resource packs to Bedrock packs for Geyser
</p>

[![Docs](https://github.com/PortalMCTool/portalmctool.github.io/actions/workflows/docs.yml/badge.svg)](https://github.com/PortalMCTool/portalmctool.github.io/actions/workflows/docs.yml)
[![Website](https://img.shields.io/badge/website-online-brightgreen)](https://portalmctool.github.io/)
[![Built with Zensical](https://img.shields.io/badge/built_with-Zensical-7C3AED)](https://zensical.org)
[![License](https://img.shields.io/badge/license-GPL--3.0--or--later-blue)](LICENSE)

</div>

## Project layout

- `docs/` contains the Zensical project. Edit pages and assets in `docs/src/`.
- `index.html` is the project homepage.
- `assets/` contains the shared Portal logo, homepage illustration and feature icons. The build copies this folder to `build/assets/`.
- `editor/` is reserved for the web editor.
- `build/` contains the generated site published by GitHub Pages.

## Build the site

Install [uv](https://docs.astral.sh/uv/) and run the following command from the repository root. On Windows, use Git Bash.

```sh
sh build.sh
```

The script installs the locked dependencies and replaces `build/` after a successful documentation build. Serve that directory to preview the complete site at <http://localhost:8000/>.

```sh
python -m http.server 8000 --directory build
```

## Edit the documentation

For live reload while writing pages, run the development server from the docs project. The preview loads the shared logo from the published website.

```sh
cd docs
uv run --locked python -m zensical serve
```
