#!/bin/bash
# got.sh SECS label.. : waits for the next of them to come in, and shows what's new
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/moves; T=$1; shift; n=0
for i in $(seq 1 $((T/5))); do for l in "$@"; do if [ -s $S/$l.txt ] && [ ! -f $S/.seen_$l ]; then touch $S/.seen_$l; echo "== $l"; cut -c1-1100 $S/$l.txt; n=1; fi; done; [ $n = 1 ] && break; sleep 5; done; date
