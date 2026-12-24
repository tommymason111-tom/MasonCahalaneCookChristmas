#!/bin/bash
# soak.sh LABEL place secs me [ROOT=]
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; export NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=${ROOT:-$S/snaps/s5} DEV=iphone NODRAW=1 NOTRACK=1 ME=$4
timeout 290 node run.cjs $S/mt/t_soak.js $1 $2 $3 > $S/mt/soak_$1.txt 2>&1; cut -c1-500 $S/mt/soak_$1.txt
