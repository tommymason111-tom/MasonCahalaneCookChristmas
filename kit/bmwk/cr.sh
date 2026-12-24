#!/bin/bash
# cr.sh LOG DEV draw|nodraw test.js LABEL args... : in the queue till it gets its turn
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; L=$S/bmwk/$1; D=$2; K=$3; shift 3
for i in 1 2 3 4 5 6 7 8; do TO=${TO:-400} DEV=$D bash $S/crew.sh $K $S/t/bmw "$@" > $L 2>&1; grep -q "never got a turn" $L || break; done
echo "== finished" >> $L
