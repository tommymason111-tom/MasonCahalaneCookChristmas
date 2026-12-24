#!/bin/bash
# bake.sh ids : each again with its shadows worked out, in the bake queue
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/dreamp/env.sh; export THREADS=2
for i in $1; do echo "== $i $(date +%T)"; flock $S/sw/lockb nice -n 5 bash $DW/go.sh $i; done > $DW/bake.log 2>&1; echo "ALLDONE $(date +%T)" >> $DW/bake.log
