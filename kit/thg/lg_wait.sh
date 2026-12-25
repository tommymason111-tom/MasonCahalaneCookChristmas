#!/bin/bash
# lg_wait.sh LABEL...: waits till all of these have an answer (walkp/LABEL.txt ends in "exit n")
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
for i in $(seq 1 400); do n=0; for l in "$@"; do tail -c 60 $S/walkp/$l.txt 2>/dev/null | grep -qE "exit [0-9]|HALF AN|no answer" || n=$((n+1)); done; [ $n = 0 ] && break; sleep 5; done; for l in "$@"; do echo "$l: $(tail -n 1 $S/walkp/$l.txt)"; done
