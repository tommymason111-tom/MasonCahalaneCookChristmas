#!/bin/bash
# go.sh LOG DEV test args: crew.sh till it gets a turn
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; L=$1; export DEV=$2; shift 2
for k in $(seq 1 40); do TO=${TO:-420} bash $S/crew.sh nodraw $S/t/beers "$@" > $S/tip/$L 2>&1; grep -q "never got a turn" $S/tip/$L || break; done; echo DONE >> $S/tip/$L
