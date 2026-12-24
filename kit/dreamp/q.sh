#!/bin/bash
# q.sh "ids" [args]: each made in turn, once whatever's being made now has finished
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/dreamp/env.sh; ids=$1; shift
exec 9>$S/dreamp/q.lock; flock 9
for i in $ids; do echo "== $i"; bash $DW/go.sh $i "$@"; done
echo ALLDONE
