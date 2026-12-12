<div align="center">
  <a href="https://portalmctool.github.io/docs/">
    <img src="https://portalmctool.github.io/docs/assets/images/logo.png" alt="Logo" width="120" height="120">
  </a>

<h3>Portal Docs</h3>

<p>
  <b>Documentation for Portal</b><br>
  Convert Java resource packs to Bedrock packs for Geyser
</p>

[![Docs](https://github.com/PortalMCTool/portalmctool.github.io/actions/workflows/docs.yml/badge.svg)](https://github.com/PortalMCTool/portalmctool.github.io/actions/workflows/docs.yml)
[![Website](https://img.shields.io/badge/docs-online-brightgreen)](https://portalmctool.github.io/docs/)
[![Built with Zensical](https://img.shields.io/badge/built_with-Zensical-7C3AED)](https://zensical.org)
[![License](https://img.shields.io/badge/license-GPL--3.0--or--later-blue)](LICENSE)

</div>

## Project layout

- `docs/` contains the Zensical project. Edit pages and assets in `docs/src/`.
- `index.html` redirects the site root to `/docs/`.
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

For live reload while writing pages, run the development server from the docs project.

```sh
cd docs
uv run --locked python -m zensical serve
```
