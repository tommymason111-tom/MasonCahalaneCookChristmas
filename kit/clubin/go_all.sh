#!/bin/bash
# go.sh NAME [quick|full] : bake, pack, both pictures, pairs
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/bl/env.sh; export PYTHONDONTWRITEBYTECODE=1 PARK_WORK=$S/clubin/work ASTC; cd $S/sw/all/tools/park
[ "$2" = none ] || nice -n 5 $THINGS_PY clubin.py bake ${2:-quick} 2>&1 | grep -E "Error|error|Trace|line |middling|done|used" 
ASTC_Q=${ASTC_Q:-60} $THINGS_PY clubin.py pack 2>&1 | tail -5
[ "$1" = - ] && exit; TO=100 TRIES=60 /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/clubin/in_all.sh $1 "${3:-bar:@bar;bingo:@bingo}" ${4:-1500} ${5:-1000}
for w in bar bingo; do f=$(ls $S/clubin/pics/$1/*_$w.png 2>/dev/null); [ -n "$f" ] && $THINGS_PY $S/clubin/pair.py $w $f $S/clubin/v_$w.jpg 1000; done
for w in bar bingo; do f=$(ls $S/clubin/pics/$1/*_$w.png 2>/dev/null); [ -n "$f" ] && echo "== $w" && $THINGS_PY $S/clubin/patch.py $w $f; done
