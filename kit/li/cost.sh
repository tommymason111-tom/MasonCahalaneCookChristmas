#!/bin/bash
# cost.sh LABEL dev root only extra
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; DEV=$2 NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$3 NODRAW=1 NOTRACK=1 timeout ${TO:-200} node run.cjs $S/li/t_cost.js $1$2 views_tewkes.json tewkes "${4:--}" "$5" > $S/li/cost_$1_$2.log 2>&1; echo "code $?" >> $S/li/cost_$1_$2.log
