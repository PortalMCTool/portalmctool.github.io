#!/bin/sh
set -eu
cd "$(dirname "$0")"
test -f index.html
test -f assets/logo.png

(
    cd editor
    # A running Vite server locks native modules on Windows. Reuse them locally.
    if [ -d node_modules ] && [ -z "${CI:-}" ]; then
        npm install --no-audit --no-fund
    else
        npm ci --no-audit --no-fund
    fi
    npm test
    npm run build
)

# Zensical requires its output to stay inside the documentation project.
(
    cd docs
    uv run --locked python -m zensical build --clean
)

# Replace the published tree only after both projects build successfully.
test -f docs/site/index.html
test -f editor/dist/index.html
rm -rf build
mkdir build
mv docs/site build/docs
cp -R editor/dist build/editor
cp -R assets build/assets
cp index.html build/index.html
