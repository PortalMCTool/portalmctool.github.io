# Portal documentation

The user documentation of Portal (Java resource pack -> Bedrock pack for Geyser), built with
[Zensical](https://zensical.org) and published to GitHub Pages.

This is the organisation site `https://portalmctool.github.io/`. The documentation is served under
[`/docs/`](https://portalmctool.github.io/docs/): Zensical builds it into `site/docs/` (`site_dir`), and the
workflow copies `root/` (a redirect from `/` to `/docs/`) to the top of `site/`. Anything else the site
should serve at its root goes in `root/`.

## Work on it

Needs [uv](https://docs.astral.sh/uv/).

```sh
uv sync                 # installs Zensical into .venv (version pinned in uv.lock)
uv run zensical serve   # preview at http://localhost:8000, reloads on change
uv run zensical build   # writes site/docs/; strict, so a broken link or anchor fails the build
```

Pages are in `docs/`, the menu is `nav` in `zensical.toml`.

## Publish

`.github/workflows/docs.yml` builds every push and pull request and deploys pushes to `main`. In the
repository settings, set **Pages > Source** to **GitHub Actions** once.

When the converter repository is public, set `repo_url`, `repo_name` and `edit_uri` in `zensical.toml`.

## Keeping it right

The pages describe Portal `0.1.0-SNAPSHOT` and were checked against its source (`plugin.yml`,
`config.yml`, `PortalConfig`, `PortalCommand`, `ConvertService`, `ConvertPack`, the workflows). When those
change, update the matching page:

| Converter source | Page |
|---|---|
| `plugin-paper/src/main/resources/config.yml`, `PortalConfig` | `docs/server/configuration.md` |
| `PortalCommand`, `ConvertService` | `docs/server/commands.md` |
| `GeyserInstaller` | `docs/server/geyser.md` |
| `core/src/test/.../ConvertPack.java` | `docs/convert/command-line.md` |
| `.github/workflows/ci.yml` | `docs/convert/github-actions.md` |
| `AGENTS.md` "Known gaps", "Not done" | `docs/limitations.md` |
