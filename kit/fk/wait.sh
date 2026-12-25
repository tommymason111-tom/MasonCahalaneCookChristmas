#!/bin/bash
# wait.sh N : waits till N more of my answers are in (files in fk/*.txt with something in them), or 25 minutes
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/fk; c() { local n=0; for f in "$S"/*.txt; do [ -s "$f" ] && n=$((n+1)); done; echo $n; }; a=$(c); for i in $(seq 1 150); do b=$(c); [ $((b-a)) -ge "$1" ] && break; sleep 10; done; date; ls -t --time=ctime "$S"/*.txt | head -$((b-a+1))
