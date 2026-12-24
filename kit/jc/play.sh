#!/bin/bash
# play.sh TAG [root] : a proper go of every mode, both houses, three devices
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; tag=$1; W=${2:-t/joincheck}; ME=(tommy karen lisa michael charli jimmy paul sophie tommy karen lisa joan michael charli paul jimmy sophie joan); i=0
for d in iphone quest pc; do for p in sandybay tewkes; do for m in hangry fling roam; do me=${ME[$i]}; i=$((i+1)); [ $m != roam ] && [ $me = joan ] && me=tommy; TO=900 DEV=$d bash $S/crew.sh nodraw $S/$W t_jc_play.js $d-$p-$m $p $m $me 120 $tag > $S/jc/o/play_${tag}_${d}_${p}_${m}.txt 2>&1 & done; done; done; wait
