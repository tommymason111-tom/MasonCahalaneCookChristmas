#!/bin/bash
# farbake.sh file.py ids...  : draws their labels here (a quick look), bakes them on the other computers three at a time, puts what comes back in $S/bl/out
LB=${LB:-fbm}; S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/bl/env.sh; cd $S/t/furnb; F=$1; shift; T=$S/furnb/_t$LB; touch $T; [ "$NOQ" ] || tools/things/run.sh $F -q "$@" 2>&1 | grep -v "^$" | tail -40
mkdir -p tools/things/_lab; [ "$NOQ" ] || find $S/bl/lab -newer $T -name "*.png" -exec cp {} tools/things/_lab/ \; ; for n in ft_ $LABS; do cp -n $S/bl/lab/$n* tools/things/_lab/ 2>/dev/null; done
i=0; B=(); P=(); for id in "$@"; do B+=("$id"); if [ ${#B[@]} = ${N:-4} ]; then i=$((i+1)); bash $S/hm/farpy.sh ${LB}$i $S/t/furnb tools/things/_far.py @OUT $F "${B[@]}" & P+=($!); B=(); sleep 2; fi; done
[ ${#B[@]} -gt 0 ] && { i=$((i+1)); bash $S/hm/farpy.sh ${LB}$i $S/t/furnb tools/things/_far.py @OUT $F "${B[@]}" & P+=($!); }
wait "${P[@]}"; for j in $(seq $i); do grep -h " tris \|FAILED\|Error\|code" $S/hm/farm/${LB}$j.log | tail -12; for f in $S/hm/farm/${LB}$j/*; do b=$(basename $f); case $b in v_*) mv $f $S/bl/view/${b#v_};; *.npz|*.png) mv $f $S/bl/out/$b;; esac; done; done; echo ALLDONE
