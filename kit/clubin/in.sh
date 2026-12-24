#!/bin/bash
# in.sh OUTNAME 'views' [w] [h]: takes the drawing lock, like park.sh
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; N=$1; V=$2; W=${3:-1000}; H=${4:-667}; mkdir -p $S/clubin/pics/$N; rm -f $S/clubin/pics/$N/*.png
for try in $(seq 1 ${TRIES:-25}); do exec 9>$S/sw/lock3; if flock -n 9; then cd $S/vrwork; PO=$S/clubin/pics/$N NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$S/sw/clubin DEV=${DEV:-pc} NODRAW=1 NOTRACK=1 nice -n -8 timeout ${TO:-110} node run.cjs ${T:-$S/clubin/t_in.js} CI "$V" $W $H 9>&9 2>&1 | cut -c1-1500; flock -u 9; ls $S/clubin/pics/$N; exit 0; fi; sleep 2; done; echo "never got a turn"
