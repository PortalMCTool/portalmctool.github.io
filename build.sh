#!/bin/sh
set -eu
cd "$(dirname "$0")"
test -f index.html
test -f assets/logo.png

# Zensical requires its output to stay inside the documentation project.
(
    cd docs
    uv run --locked python -m zensical build --clean
)

# Replace the published tree only after the documentation builds successfully.
test -f docs/site/index.html
rm -rf build
mkdir build
mv docs/site build/docs
cp -R assets build/assets
cp index.html build/index.html
