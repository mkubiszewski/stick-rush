#!/bin/sh
# Copies the game into the app. The first release comes from the repository root: the files the web version keeps for offline play.
# STICKRUSH_GAME=2 packs version 2 instead, from a finished `npm run build` in game/.
set -eu
from="$1"; to="$2/www"
rm -rf "$to"; mkdir -p "$2"
if [ "${STICKRUSH_GAME:-1}" = 2 ]; then
  [ -f "$from/game/dist/index.html" ] || { echo "error: build version 2 first: cd game && npm ci && npm run build" >&2; exit 1; }
  cp -R "$from/game/dist" "$to"; rm -f "$to/sw.js" "$to/classic/sw.js"; exit 0
fi
mkdir -p "$to/fonts" "$to/tale"
cp "$from"/index.html "$from"/privacy.html "$from"/*.js "$from"/*.css "$from"/*.png "$from"/*.mp3 "$from"/*.wav "$from"/manifest.webmanifest "$to"/
cp "$from"/fonts/* "$to/fonts/"
cp "$from"/tale/*.js "$to/tale/"
rm -f "$to/sw.js"
