#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/clubin; for i in $(seq 1 100); do n=0; for f in "$@"; do grep -q "^ended" $S/$f.log 2>/dev/null && n=$((n+1)); done; [ $n = $# ] && break; sleep 5; done; for f in "$@"; do echo "== $f"; tail -n 36 $S/$f.log | cut -c1-300; done
