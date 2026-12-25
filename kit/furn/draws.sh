#!/bin/bash
# draws.sh OUT ROOT zones "shots" "js" [pics]
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; mkdir -p $S/furn/draws; DEV=${DEV:-quest} bash $S/far/far.sh draw $2 fa_draws.js $1 out=$1 place=${PLACE:-sandybay} zones=${3:-none} "shots=$4" pics=${6:-0} size=${SIZE:-640x512} run=$(echo "$5" | base64 -w0) > $S/furn/$1.log 2>&1
