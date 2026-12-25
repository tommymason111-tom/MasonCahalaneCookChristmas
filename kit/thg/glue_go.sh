#!/bin/bash
# glue_go.sh dev:place[:parts] ...  sends them all, waits up to 55 s
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
for a in "$@"; do IFS=: read d p t <<< "$a"; n=${d}_$p; rm -f $S/thg/glue_$n.txt; (FIRST=1 TO=${TO:-320} DEV=$d setsid bash $S/far/far.sh nodraw $S/t/glue ${TEST:-t_glue.js} ${TEST:-t_glue.js}_$n glue_$n $p ${t:-tube,things,folk,shake} > $S/thg/glue_$n.txt 2>&1 &); done
