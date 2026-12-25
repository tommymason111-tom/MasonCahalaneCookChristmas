#!/bin/bash
# run.sh LABEL MODE(draw|nodraw) test args... : one here, wait for it (under a minute), print it
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; L=$1; M=$2; T=$3; shift 3; cd $S/thg; rm -f $L.txt; (TO=${TO:-170} DEV=${DEV:-quest} LK=${LK:-2} timeout 220 bash $S/far/crew.local.sh $M $S/t/bar $T $L "$@" > $L.txt 2>&1 &)
for i in $(seq 1 26); do sleep 2; grep -qa "PROBLEMS\|: OK\|FAILED\| OK" $L.txt && break; done; sleep 1; cut -c1-${W:-240} $L.txt | tail -${N:-60}
