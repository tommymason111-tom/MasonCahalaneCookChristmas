#!/bin/bash
# dev.sh script.js outprefix args: a quick look on a bare page (a second or two, so it doesn't wait in line)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$S/t/n7 DEV=${DEV:-pc} NODRAW=1 NOTRACK=1 nice -n 5 timeout ${TO:-60} node run.cjs $S/thg/t_inc_dev.js inc1 "$@" 2>&1 | if [ -n "$LIVE" ]; then cat; else tail -${N:-14}; fi
