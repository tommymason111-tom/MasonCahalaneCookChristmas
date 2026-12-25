#!/bin/bash
# run.sh dev draw|nodraw root test label outfile args...   (each waits by itself; if this computer restarts, the answers are found again by label with got.sh)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; D=$1 K=$2 R=$3 T=$4 L=$5 F=$6; shift 6
(TO=${TO:-420} DEV=$D setsid bash $S/far/far.sh $K $R $T $L "$@" > $S/glos/$F.txt 2>&1 &)
