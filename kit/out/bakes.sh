#!/bin/bash
# bakes.sh TAG layer "parts" samples "seeds" : one job each on the far computers -> $S/out/TAG/
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; mkdir -p $S/out/$1; for s in $5; do for p in $3; do (T=o$1_$2_${p}_$s; TO=${TO:-1200} bash $S/hm/farpy.sh $T $S/t/outside tools/light/out.py lit $2 $p $4 $s @OUT; mv $S/hm/farm/$T/*.npz $S/out/$1/ 2>/dev/null; rmdir $S/hm/farm/$T 2>/dev/null; echo "$T $(tail -1 $S/hm/farm/$T.log)" >> $S/out/$1/done.txt) & done; done; wait
