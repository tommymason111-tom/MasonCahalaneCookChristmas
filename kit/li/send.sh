#!/bin/bash
# the whole house's light, from scratch
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/li
export TO=2400 FIRST=1
./bakes.sh $1 "lamps" 16 "1 2 3 4 5" & sleep 2
./bakes.sh $1 "sky" 24 "1 2 3 4" & sleep 2
./bakes.sh $1 "tables" 24 "1 2 3" & sleep 2
./bakes.sh $1 "glow" 16 "1 2 3 4" & sleep 2
./bakes.sh $1 "sun" 24 "1 2 3" & wait
