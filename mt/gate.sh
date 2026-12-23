#!/bin/bash
# gate.sh NAME snap part seeds
S=/tmp/xm; cd $S/vrwork; export NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$S/snaps/$2 DEV=quest NODRAW=1 NOTRACK=1 NEAR=1 SEED=$4
timeout 110 node run.cjs $S/lagw2/t_shake5.js $1 sandybay own $3 paul,lisa,karen,jimmy > $S/mt/gate_$1.txt 2>&1
