#!/bin/bash
# pair.sh <tag> <me:place:mode>: old and new take turns on the SAME computer (two orders), at each speed and pace in PACES. Results ld/pr_<tag>_<pace>_<order>.txt
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; T=$1; K=$2; cd $S
for p in ${PACES:-n1 r1 n3 r3}; do case ${p:0:1} in n) W=1500; B=2500;; r) W=0; B=350;; esac; for o in a b; do if [ $o = a ]; then L="old/$K $K old/$K $K"; else L="$K old/$K $K old/$K"; fi; O=$S/ld/pr_${T}_${p}_$o.txt; rm -f $O
(MARKS=1 THR=${p:1:1} WAIT=$W BET=$B TO=${TO:-500} FIRST=1 DEV=quest setsid nohup bash $S/far/far.sh nodraw $S/ld/${PR:-pairO} ../mt/t_lane.js P$T$p$o $L > $O 2>&1; echo "exit $?" >> $O) & done; done; wait
