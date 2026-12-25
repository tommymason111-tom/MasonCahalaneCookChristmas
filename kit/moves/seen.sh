#!/bin/bash
# seen.sh SECS files.. : waits till they've all got something in them, or that long
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; T=$1; shift; for i in $(seq 1 $((T/5))); do n=0; for f in "$@"; do [ -s $S/moves/$f.txt ] || n=1; done; [ $n = 0 ] && break; sleep 5; done; for f in "$@"; do [ -s $S/moves/$f.txt ] && echo "have $f"; done
