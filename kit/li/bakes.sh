#!/bin/bash
# bakes.sh TAG "layers" samples "seeds" : one job each on the far computers; the answers gathered in $S/li/TAG/
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; mkdir -p $S/li/$1; for s in $4; do for l in $2; do (T=$1_${l}_$s; [ "$s" = 1 ] && export FIRST=1; bash $S/hm/farpy.sh $T $S/t/light tools/light/bake.py lit ${PL:-tewkes} $l $3 $s @OUT; mv $S/hm/farm/$T/*.np? $S/li/$1/ 2>/dev/null; rmdir $S/hm/farm/$T 2>/dev/null; echo "$T $(tail -1 $S/hm/farm/$T.log)" >> $S/li/$1/done.txt) & done; done; wait
