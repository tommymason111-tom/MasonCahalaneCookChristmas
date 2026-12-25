#!/bin/bash
# stamp the worktree given, with whatever git doesn't know about in js/ and assets/ moved aside while it's done, then put back
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
cd "$1" || exit 1; H=$(mktemp -d "$S/nt/aside.XXXX"); L="$H/list"; git ls-files --others --exclude-standard js assets | grep -v '^assets/ready/' > "$L"
back() { while read -r f; do [ -e "$H/f/$f" ] && mv -n "$H/f/$f" "$f"; done < "$L"; find "$H/f" -type f 2>/dev/null | grep -q . && echo "STILL ASIDE in $H" || rm -r "$H"; }
trap back EXIT
while read -r f; do mkdir -p "$H/f/$(dirname "$f")"; mv "$f" "$H/f/$f"; done < "$L"; echo "moved aside: $(wc -l < "$L")"
python3 tools/stamp.py | tail -1; A=$(cat index.html version.json | md5sum); python3 tools/stamp.py | tail -1; [ "$A" = "$(cat index.html version.json | md5sum)" ] && echo "second stamp changed nothing" || echo "SECOND STAMP CHANGED SOMETHING"
