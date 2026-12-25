#!/bin/bash
# sbcost.sh rounds : what a picture of Sandy Bay costs, the live game and mine by turns on this one computer, headset settings
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; : > $S/li/sbcost.log
for i in $(seq 1 $1); do for k in old new; do R=$S/t/tewkes; [ $k = old ] && R=$S/t/light; DEV=${DEV:-quest} NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$R NODRAW=1 NOTRACK=1 timeout 240 node run.cjs $S/li/t_cost2.js $k views_sbcost.json sandybay 2>&1 | grep " ms \|shaders\|rror" | cut -c1-160 >> $S/li/sbcost.log; done; done; echo done >> $S/li/sbcost.log
