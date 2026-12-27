#!/bin/bash
# go1.sh ROOT TO "dev LABEL test place args" ...   start each once; the label goes along by itself (run.cjs eats the first word as the label, so start.sh "cs_b.js tewkes" ran Sandy Bay)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; R=$1 T=$2; shift 2
for x in "$@"; do set -- $x; dev=$1 lab=$2 js=$3; shift 3; (RELEASE=1 FIRST=1 TO=$T DEV=$dev setsid nohup bash $S/far/far.sh draw $R $js $lab "$@" > $S/live109/$lab.txt 2>&1; echo "exit $?" >> $S/live109/$lab.txt) > /dev/null 2>&1 & done
