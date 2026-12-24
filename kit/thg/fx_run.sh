#!/bin/bash
# fx_run.sh LABEL draw|nodraw DEV test.js args... : one at a time, out to thg/fx_LABEL.txt
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; L=$1; K=$2; D=$3; T=$4; shift 4
( flock 7; TO=${TO:-300} DEV=$D bash $S/far/crew.local.sh $K ${ROOT:-$S/t/crash} $T $L "$@" > $S/thg/fx_$L.tmp 2>&1; mv $S/thg/fx_$L.tmp $S/thg/fx_$L.txt ) 7>$S/thg/fx.lock < /dev/null > /dev/null 2>&1 &
