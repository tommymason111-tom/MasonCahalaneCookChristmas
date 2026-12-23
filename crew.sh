#!/bin/bash
# crew.sh draw|nodraw ROOT test.js LABEL args...   takes its turn (one drawing page at a time over everybody, two that don't draw), then runs a test. TO= seconds, DEV=pc|quest|iphone
S=/tmp/xm; K=$1; R=$2; shift 2; [ $K = draw ] && L="lock3" || L="lock1 lock2"
for n in $(seq 1 600); do for l in $L; do exec 9>$S/sw/$l; if flock -n 9; then cd $S/vrwork; NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$R DEV=${DEV:-pc} NODRAW=1 NOTRACK=1 nice -n ${NICE:-3} timeout ${TO:-110} node run.cjs $S/thg/"$@" 9>&9; exit $?; fi; done; sleep 1; done; echo "never got a turn"
