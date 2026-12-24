#!/bin/bash
cd /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa30
for c in c24 c23 c28; do WAITCAST=8 ./run.sh A $c.js > $c.log 2>&1; done; touch q3.done
