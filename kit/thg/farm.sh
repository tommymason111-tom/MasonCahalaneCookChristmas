#!/bin/bash
# farm.sh LABEL MODE test args.. : on a test computer, in the background, output to thg/LABEL.txt (ends OK / PROBLEMS)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; L=$1; M=$2; T=$3; shift 3; cd $S/thg; rm -f $L.txt; (TO=${TO:-300} DEV=${DEV:-quest} FIRST=1 setsid nohup bash $S/far/far.sh $M ${ROOT:-$S/t/bar} $S/thg/$T $L "$@" > $L.txt 2>&1 &)
