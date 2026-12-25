#!/bin/bash
# sbbusy.sh rounds : the game's own work per picture at Sandy Bay in the headset, the live game and mine by turns
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; : > $S/li/sbbusy.log
for i in $(seq 1 $1); do for k in old new; do R=$S/t/tewkes; [ $k = old ] && R=$S/t/_next; DEV=quest NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$R NODRAW=1 NOTRACK=1 timeout 110 node run.cjs $S/li/t_busy.js $k sandybay tommy 2>&1 | grep "pictures, middle" | cut -c1-160 >> $S/li/sbbusy.log; done; done; echo done >> $S/li/sbbusy.log
