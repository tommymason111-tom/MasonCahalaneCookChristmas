#!/bin/bash
# shot.sh snippet.js : takes the drawing turn like everybody (crew.sh's locks), then pictures of the wood by itself (small: no game in it)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
for n in $(seq 1 60000); do for l in lock3 lock2; do exec 9>$S/sw/$l; if flock -n 9; then while [ $(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo) -lt 1800 ]; do sleep 1; done; cd $S/xw; NODE_PATH=$(npm root -g) nice -n 3 timeout ${TO:-300} node shot.cjs "$1"; exit $?; fi; done; sleep 0.1; done; echo "never got a turn"
