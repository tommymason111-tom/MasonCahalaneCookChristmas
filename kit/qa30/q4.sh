#!/bin/bash
cd /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa30
WAITCAST=8 ./run.sh V c28.js > V_c28.log 2>&1 &
./run.sh V c25.js > V_c25.log 2>&1 &
./run.sh V c21.js > V_c21.log 2>&1
wait
WAITCAST=8 ./run.sh V c23.js > V_c23.log 2>&1 &
WAITCAST=8 ./run.sh V c24.js > V_c24.log 2>&1
wait; touch q4.done
