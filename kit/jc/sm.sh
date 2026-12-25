#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; W=${1:-t/joincheck}; tag=${2:-a}
for d in iphone quest pc; do for p in sandybay tewkes; do for m in hangry fling roam; do TO=330 DEV=$d bash $S/crew.sh nodraw $S/$W t_smoke.js $d-$p-$m $p $m > $S/jc/o/sm_${tag}_${d}_${p}_${m}.txt 2>&1 & sleep 0.2; done; done; done; wait
