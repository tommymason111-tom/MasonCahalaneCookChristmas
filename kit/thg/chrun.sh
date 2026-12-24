#!/bin/bash
# chrun.sh LOG kind test label args... : a test of mine, asked for again if the queue gave up on it (three goes)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; L=$S/sw/$1; K=$2; shift 2; : > $L
for i in 1 2 3 4 5 6 7 8; do bash $S/crew.sh $K $S/t/chat "$@" > $L.tmp 2>&1; grep -q "never got a turn" $L.tmp || break; done; mv $L.tmp $L
