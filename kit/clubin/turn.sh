#!/bin/bash
# turn.sh LABEL: the whole-game test, waiting its turn on the same lock as crew.sh nodraw, with the same check that there's memory for it
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
exec 9>$S/sw/lock2; flock -w 3400 9 || { echo "no turn"; exit 1; }
exec 8>$S/sw/lockmem; flock -w 600 8; for m in $(seq 1 300); do [ $(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo) -gt 4800 ] && break; sleep 2; done; ( exec 9>&-; sleep 18 ) & exec 8>&-
cd $S/vrwork; NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$S/t/club DEV=${DEV:-iphone} NODRAW=1 NOTRACK=1 nice -n 3 timeout 420 node run.cjs $S/thg/t_clubleft.js $1 9>&9
