#!/bin/bash
# far.sh <tag> <n> <args...>: every root in ROOTS, n times each, on the far computers, at once. Results in ld/<tag>_<root>_<i>.txt
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; T=$1; N=$2; shift 2; cd $S
for r in ${ROOTS:-_next light}; do for i in $(seq 1 $N); do rm -f $S/ld/${T}_${r}_$i.txt; (TO=${TO:-300} FIRST=1 DEV=${DEV:-quest} setsid nohup bash $S/far/far.sh nodraw $S/t/$r ../mt/${TEST:-t_lane.js} ${T}${r}$i "$@" > $S/ld/${T}_${r}_$i.txt 2>&1; echo "exit $?" >> $S/ld/${T}_${r}_$i.txt) & done; done; wait
