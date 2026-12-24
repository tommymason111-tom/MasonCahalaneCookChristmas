#!/bin/bash
# run.sh draw|nodraw DEV TO test.js LABEL args : keeps asking for a turn
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; K=$1; D=$2; T=$3; shift 3; L=$S/scw/$2.log; mkdir -p $S/scw/pics
for i in 1 2 3 4 5 6; do TO=$T DEV=$D bash $S/crew.sh $K $S/t/xpark "$@" > $L 2>&1; grep -q "never got a turn" $L || break; done; cut -c1-3000 $L | tail -60
