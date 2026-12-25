#!/bin/bash
# wait2.sh a b c : until any of fk/<name>.txt that's empty now has something in it
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/fk; L=""; for f in "$@"; do [ -s "$S/$f.txt" ] || L="$L $f"; done; for i in $(seq 1 57); do for f in $L; do [ -s "$S/$f.txt" ] && { date; echo "in: $f"; sleep 4; cut -c1-1200 "$S/$f.txt" | head -80; exit 0; }; done; sleep 10; done; date; echo "nothing yet:$L"
