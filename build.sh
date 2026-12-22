#!/bin/sh
# Packt src/ als ZIP für den Chrome Web Store bzw. zum Weitergeben.
set -e
cd "$(dirname "$0")"
v=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' src/manifest.json)
mkdir -p dist
rm -f "dist/bookmark-tiles-$v.zip"
(cd src && zip -qr "../dist/bookmark-tiles-$v.zip" . -x '.*')
echo "dist/bookmark-tiles-$v.zip"
