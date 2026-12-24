#!/bin/bash
# seq.sh ROOT TAG test place N [ways...] : one run into a file (one at a time)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/floorw; R=$1; TAG=$2; T=$3; P=$4; shift 3
TO=${TO:-115} ./run.sh $R $T.js $TAG "$@" > r_${TAG}_${T}_$P${SUF}.txt 2>&1; grep -v "^ *$" r_${TAG}_${T}_$P${SUF}.txt | cut -c1-700
