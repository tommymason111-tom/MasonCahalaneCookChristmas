#!/bin/bash
# loc.sh LABEL dev only extra : as shots.sh, on this computer
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; OUT=$1 DEV=$2 NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=${ROOT:-$S/t/light} NODRAW=1 NOTRACK=1 nice -n 3 timeout ${TO:-150} node run.cjs $S/li/t_rooms.js $1$2 views_tewkes.json tewkes "${3:--}" "$4" > $S/li/$1_$2.log 2>&1; echo "code $?" >> $S/li/$1_$2.log
