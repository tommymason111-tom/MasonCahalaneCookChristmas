#!/bin/bash
# w.sh LABEL.. : wait (under 55 s) till they're all finished, then print
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/thg; for i in $(seq 1 26); do ok=1; for l in "$@"; do grep -qa "PROBLEMS\|: OK\| OK" $l.txt || ok=0; done; [ $ok = 1 ] && break; sleep 2; done; for l in "$@"; do cut -c1-${W:-260} $l.txt | tail -${N:-60}; done
