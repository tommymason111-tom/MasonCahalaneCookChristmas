#!/bin/bash
# bk.sh WORKDIR SPP LOG : works out the clubhouse's light, in the bake queue
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/bl/env.sh; export PYTHONDONTWRITEBYTECODE=1 PARK_WORK=$S/clubin/$1 SPP=$2 THREADS=${TH:-3}; mkdir -p $PARK_WORK; rm -rf $S/clubin/src_$1; cp -r $S/t/club/tools/park $S/clubin/src_$1; cd $S/clubin/src_$1
date > $S/clubin/$3; flock $S/sw/lockb nice -n 5 $THINGS_PY clubin.py bake ${4:-quick} 2>&1 | grep --line-buffered -E "Error|error|Trace|line |middling|done|used|round" >> $S/clubin/$3; date >> $S/clubin/$3
