#!/bin/bash
# q.sh draw|nodraw DEV LOG test.js LABEL args: waits its turn, however long that is
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; K=$1; D=$2; L=$S/bp/$3; shift 3
for i in $(seq 1 12); do TO=${TO:-420} DEV=$D bash $S/crew.sh $K $S/t/xbeep "$@" > $L.tmp 2>&1; grep -q "never got a turn" $L.tmp || break; done; mv $L.tmp $L
