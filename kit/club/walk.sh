#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$S/sw/club DEV=${DEV:-pc} NODRAW=1 NOTRACK=1 timeout ${TO:-110} node run.cjs $S/club/t_walk.js P 2>&1 | cut -c1-300
