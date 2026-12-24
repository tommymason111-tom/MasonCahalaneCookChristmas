#!/bin/bash
# run.sh OUT draw|nodraw test label args...: crew.sh, asked again till it gets a turn
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; O=$S/xtelly_pics/$1; K=$2; shift 2
for i in $(seq 1 30); do bash $S/crew.sh $K $S/t/xtelly "$@" > $O 2>&1; grep -q "never got a turn" $O || break; done; echo "[done]" >> $O
