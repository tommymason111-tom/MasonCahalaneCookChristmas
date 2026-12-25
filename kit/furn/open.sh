#!/bin/bash
# open.sh OUT ROOT PLACE "shots" "js to run first" [size]
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; rm -rf $S/tspic/$1; DEV=${DEV:-quest} bash $S/far/far.sh draw $2 fa_open.js $1 out=$1 place=$3 zones=none clean=1 "shots=$4" size=${6:-1000x800} run=$(echo "$5" | base64 -w0) > $S/furn/$1.log 2>&1
