#!/bin/bash
# sb.sh ROOT OUT DEV LABEL [parts]: the 21 Sandy Bay views on the other computers, in three jobs side by side
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
for i in ${5:-1 2 3}; do (TO=400 DEV=$3 timeout 560 bash $S/far/far.sh draw $1 ts_pics.js $4$i out=$2 place=sandybay zones=none clean=1 "shots=$(cat $S/tspic/sbs$i.txt)" size=${SIZE:-1200x760} > $S/tspic/$4$i.log 2>&1 &); done
