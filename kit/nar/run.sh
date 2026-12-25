#!/bin/bash
# run.sh DEV draw|nodraw test label args…   one local run, printed when it's done (or what there is after 55 s)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; D=$1; M=$2; T=$3; L=$4; shift 4; F=$S/nar/log/$L.txt; : > $F
(TO=${TO:-200} DEV=$D LK=2 setsid nohup bash $S/far/crew.local.sh $M $S/t/narnia $T $L "$@" > $F 2>&1 &)
for i in $(seq 54); do sleep 1; grep -q "no errors\|PROBLEMS" $F && break; done; cut -c1-${W:-900} $F
