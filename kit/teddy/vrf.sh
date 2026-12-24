#!/bin/bash
# vrf.sh PLACE TESTS: pictures of the fetch test
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
exec 9>$S/sw/lock3; flock -w 400 9 || { echo busy; exit 1; }
DEV=${DEV:-quest} NODRAW= TO=${TO:-170} bash $S/thg/run.sh $S/sw/teddy t_tdf.js tdfp $1 1 "$2" 2>&1 | tail -8 | cut -c1-900
