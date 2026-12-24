#!/bin/bash
# last.sh : everybody with the last shapes and legs (no shadows yet), then the shadows in the bake queue
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; L=$S/dreamp/last.log; echo "start $(date +%T)" > $L
bash $S/dreamp/repack.sh small >> $L 2>&1; bash $S/dreamp/two.sh f1 "mensah" -n & a=$!; bash $S/dreamp/two.sh f2 "rao" -n & b=$!; wait $a $b; echo "made $(date +%T)" >> $L
exec bash $S/dreamp/bake.sh "mensah rao small tan"
