#!/bin/sh
# Copies the game into the app. The list of files is the one the web version keeps for offline play.
set -eu
from="$1"; to="$2/www"
rm -rf "$to"; mkdir -p "$to/fonts" "$to/tale"
cp "$from"/index.html "$from"/privacy.html "$from"/*.js "$from"/*.css "$from"/*.png "$from"/*.mp3 "$from"/*.wav "$from"/manifest.webmanifest "$to"/
cp "$from"/fonts/* "$to/fonts/"
cp "$from"/tale/*.js "$to/tale/"
rm -f "$to/sw.js"
