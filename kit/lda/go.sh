#!/bin/bash
# go.sh LABEL ROOT TEST args: one test on another computer, its answer in lda/out/LABEL.txt
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; mkdir -p $S/lda/out; L=$1; R=$2; X=$3; shift 3; rm -f $S/lda/out/$L.txt
(TO=${TO:-300} FIRST=${FIRST-1} DEV=${DEV:-quest} setsid nohup bash $S/far/far.sh nodraw $R $X $L "$@" > $S/lda/out/$L.txt 2>&1; echo "exit $?" >> $S/lda/out/$L.txt) > /dev/null 2>&1 &
