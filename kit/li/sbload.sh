#!/bin/bash
# sbload.sh rounds : a phone's load of Sandy Bay (20 Mbps), first and second visit, the released game and mine by turns on this one computer; then what a picture costs, two more rounds
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; : > $S/li/sbload.log
for i in $(seq 1 $1); do for k in old new; do R=$S/t/tewkes; [ $k = old ] && R=$S/site; for d in iphone quest; do FIRST=1 DEV=$d NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$R NODRAW=1 NOTRACK=1 timeout 200 node run.cjs $S/thg/t_ld.js $k-$d sandybay 20 50 2>&1 | grep "sandybay 20" | cut -c1-260 >> $S/li/sbload.log; done; done; done; echo done >> $S/li/sbload.log
cp $S/li/sbcost.log $S/li/sbcost_b.log; bash $S/li/sbcost.sh 2
