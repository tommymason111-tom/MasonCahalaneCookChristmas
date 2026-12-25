#!/bin/bash
# see.sh ways <prefix> | times <tags...>
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; k=$1; shift
if [ $k = ways ]; then for f in $S/ld/$1_*.txt; do echo "=== $(basename $f) $(grep ^exit $f)"; grep " ok: \|NOT RIGHT\|FAILED\|ERR" $f | sed 's/{"me".*"seen"/ "seen"/; s/"det".*"progs"/"progs"/; s/"obj".*//' | cut -c1-520; done
else for t in "$@"; do for r in _next light; do echo "-- $t $r ($(cat $S/ld/${t}_${r}_*.txt 2>/dev/null | grep -c ^exit) done)"; grep -h "IN \|visit\|AFTER THE" $S/ld/${t}_${r}_*.txt 2>/dev/null | sed 's/;.*there at PLAY/ | there/' | cut -c1-170; done; done; fi
