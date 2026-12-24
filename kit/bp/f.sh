#!/bin/bash
# f.sh DEV LOG test.js LABEL args: on another computer
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; D=$1; L=$S/bp/$2; shift 2; rm -f $L.log; TO=${TO:-560} DEV=$D bash $S/crew.sh draw $S/t/xbeep "$@" > $L.tmp 2>&1; echo "exit $?" >> $L.tmp; mv $L.tmp $L.log
