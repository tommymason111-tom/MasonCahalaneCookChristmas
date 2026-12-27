#!/bin/bash
# gs.sh LABEL ROOT args: t_stuck.js on another computer
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S; L=$1; R=$2; shift 2
(TO=${TO:-170} FIRST=1 DEV=${DEV:-quest} setsid nohup bash $S/far/far.sh nodraw $R ../mt/${T:-t_stuck.js} $L "$@" > $S/ld/$L.txt 2>&1; echo "exit $?" >> $S/ld/$L.txt) > /dev/null 2>&1 &
