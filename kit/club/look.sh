#!/bin/bash
# look.sh '<shots>' : the buildings alone, quick
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; export NODE_PATH=$(npm root -g) ROOTS=$S/sw/club LIBS=/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs
for try in $(seq 1 200); do exec 9>$S/sw/lock3; if flock -n 9; then timeout ${TO:-110} nice -n -5 node $S/sw/club/tools/park/builds_look.cjs $S/club/look "$@" 9>&9; flock -u 9; break; fi; sleep 2; done
