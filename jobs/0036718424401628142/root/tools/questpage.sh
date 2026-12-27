#!/usr/bin/env bash
# THE QUEST TEST PAGE: a copy of this branch's game put at  <the site>/quest/  on `main`, beside the real game, which isn't
# touched. It has its own scripts, models and kept pictures, says TEST PAGE on the title screen, and shows the speed readout.
#   tools/questpage.sh <folder with main checked out>      (then look at `git status` there, commit and push)
#   to take it away again: git rm -r quest
set -e; HERE="$(cd "$(dirname "$0")/.." && pwd)"; TO="$1"; [ -f "$TO/index.html" ] && [ -f "$TO/version.json" ] || { echo "not the game's folder: $TO"; exit 1; }
python3 "$HERE/tools/stamp.py"; rm -rf "$TO/quest"; mkdir "$TO/quest"; cp -r "$HERE/index.html" "$HERE/version.json" "$HERE/sw.js" "$HERE/js" "$HERE/assets" "$TO/quest/"
echo "in $TO/quest: $(cut -c1-16 "$TO/quest/version.json")"
