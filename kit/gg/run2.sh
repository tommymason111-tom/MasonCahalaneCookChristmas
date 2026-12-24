#!/bin/bash
# run2.sh OUT draw|nodraw ROOT test LABEL args...   keeps queueing until it's had its turn
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; O=$1; shift; cd $S; for i in $(seq 1 30); do bash $S/crew.sh "$@" > $O 2>&1; grep -q "never got" $O || break; done; echo finished >> $O
