#!/bin/bash
# small.sh test.js LABEL args: a tiny page of our own, no house in it
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; SX=$S/bp NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$S/t/xbeep DEV=pc NOTRACK=1 nice -n 3 timeout ${TO:-90} node run.cjs $S/thg/"$@"
