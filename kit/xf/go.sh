#!/bin/bash
# go.sh OUT DEV KIND test LABEL args: asks for a turn till it gets one
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; O=$S/xf/$1.txt; D=$2; K=$3; shift 3
for i in $(seq 1 14); do TO=900 DEV=$D bash $S/crew.sh $K $S/t/xfood "$@" > $O 2>&1; grep -q "never got a turn" $O || exit 0; done
