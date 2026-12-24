#!/bin/bash
# prog.sh: how far the release list has got, and anything that isn't clean
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/rel285; n=$(ls *.txt | grep -vc "^log\|^all"); d=$(grep -l "^exit" *.txt | wc -l); echo "$(date -u +%T) $d of $n back"; grep -H "^exit" *.txt | grep -v "exit 0"; bash $S/ed/hidden.sh $S/rel285 200 | grep -v "strips could not" | head -${1:-12}
