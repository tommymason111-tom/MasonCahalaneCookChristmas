#!/bin/bash
# fav.sh LABEL ME place ids...: one emulator run, its own log
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; export NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=${ROOT:-$S/vrm} DEV=quest NODRAW=1 NOTRACK=1 ME=$2; L=$1; shift 2
timeout 170 node run.cjs $S/mt/t_fav.js $L "$@" > $S/mt/fav_$L.txt 2>&1; cat $S/mt/fav_$L.txt
