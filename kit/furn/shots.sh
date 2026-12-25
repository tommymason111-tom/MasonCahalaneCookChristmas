#!/bin/bash
# shots.sh OUT ROOT PLACE "shots" [size]
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; rm -rf $S/tspic/$1; DEV=${DEV:-quest} bash $S/far/far.sh draw $2 ts_pics.js $1 out=$1 place=$3 zones=none clean=1 "shots=$4" size=${5:-1000x800} > $S/furn/$1.log 2>&1
