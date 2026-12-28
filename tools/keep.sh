#!/bin/sh
# Keeps a released build playable under old/<build>/, so a match that was running when a newer version went live can be
# finished or rejoined after a refresh. Run it for the build that is live, before releasing the next one, and add the
# build to OLD in ui.js (rules version: build).   usage: tools/keep.sh <commit> <build>
set -e
c=$1; b=$2; d=old/$b; rm -rf "$d"; mkdir -p "$d"
git archive "$c" index.html style.css sim.js art.js ui.js net.js music.js version.json vendor $(git ls-tree --name-only "$c" | grep -x -e crew.js -e demo.js -e rank.js -e gates.js || true) | tar -x -C "$d"
# builds before 28 do not know they are an old copy: tell the player, with a way back
if awk "BEGIN { exit !($b < 28) }"; then
  bar="<script>(function(){var m=document.getElementById('menu');if(!m)return;var p=document.createElement('p');p.style.cssText='margin:0 0 10px;padding:8px 14px;border-radius:10px;background:#7fd0ff;color:#06202e;font-weight:700';p.innerHTML='This is version 0.0.$b, kept so that a match in progress can be finished. <a href=\"../../\" style=\"color:#06202e;text-decoration:underline\">Open the current version</a>';m.insertBefore(p,m.firstChild)})()</script>"
  awk -v bar="$bar" '{ if (index($0, "</body>")) print bar; print }' "$d/index.html" > "$d/i.tmp" && mv "$d/i.tmp" "$d/index.html"
fi
echo "kept build $b from $c in $d: $(du -sh "$d" | cut -f1)"
