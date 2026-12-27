#!/bin/bash
# wait.sh secs label...: till one of them has finished (or that long)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; T=$1; shift; for i in $(seq 1 $((T/3))); do for l in "$@"; do grep -q '^exit' $S/live109/$l.txt 2>/dev/null && { echo "done: $l"; exit; }; done; sleep 3; done; echo "not yet"
