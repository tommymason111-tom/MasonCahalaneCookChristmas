#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; DEV=$1 NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=${ROOT:-$S/t/light} NODRAW=1 NOTRACK=1 timeout 57 node run.cjs $S/li/t_late.js late "$2" "$3" 2>&1 | cut -c1-600
