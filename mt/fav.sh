#!/bin/bash
# fav.sh LABEL ME place ids...: one emulator run, its own log
S=/tmp/xm; cd $S/vrwork; export NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=${ROOT:-$S/vrm} DEV=quest NODRAW=1 NOTRACK=1 ME=$2; L=$1; shift 2
timeout 170 node run.cjs $S/mt/t_fav.js $L "$@" > $S/mt/fav_$L.txt 2>&1; cat $S/mt/fav_$L.txt
