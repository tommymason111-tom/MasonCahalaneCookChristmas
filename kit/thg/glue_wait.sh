#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
for i in $(seq 1 54); do n=0; for a in "$@"; do [ -s $S/thg/glue_$a.txt ] && n=$((n+1)); done; [ $n = $# ] && break; sleep 1; done; for a in "$@"; do echo "== $a"; cut -c1-1100 $S/thg/glue_$a.txt; done
