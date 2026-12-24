#!/bin/bash
# favf.sh LABEL DEV ME place ids...
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; export NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=${ROOT:-$S/vrm} DEV=$2 NODRAW=1 NOTRACK=1 ME=$3; L=$1; shift 3
timeout 170 node run.cjs $S/mt/t_favf.js $L "$@" > $S/mt/favf_$L.txt 2>&1; cat $S/mt/favf_$L.txt
