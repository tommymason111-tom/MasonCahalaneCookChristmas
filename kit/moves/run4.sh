#!/bin/bash
# run4.sh PREFIX N ROOT : the four sets of swings, all at once
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; i=0; for a in "family swings $2 1" "locals swings $2 2" "family plain $2 3" "locals plain $2 4"; do i=$((i+1)); TO=700 DEV=quest bash $S/far/far.sh nodraw ${3:-$S/t/moves} mv_swing.js $1$i $a > $S/moves/$1$i.txt 2>&1 & done; wait
