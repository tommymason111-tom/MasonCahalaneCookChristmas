#!/bin/bash
# wait.sh LABEL... : ends when all of them are back
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; while :; do n=0; for l in "$@"; do [ -s $S/hm/farm/$l.log ] && n=$((n+1)); done; [ $n = $# ] && break; sleep 3; done; for l in "$@"; do tail -n 1 $S/hm/farm/$l.log; done
