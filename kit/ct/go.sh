#!/bin/bash
# go.sh test DEV:LABEL:args ... sends them off and comes straight back;  see.sh LABEL... waits up to 95 s and shows
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; T=$1; shift
for q in "$@"; do IFS=: read -r d l a <<< "$q"; rm -f $S/ct/o_$l.txt; TO=${TO:-200} DEV=$d setsid nohup bash -c "bash $S/crew.sh nodraw $S/t/clubthings $T $l $a > $S/ct/o_$l.tmp 2>&1; mv $S/ct/o_$l.tmp $S/ct/o_$l.txt" > /dev/null 2>&1 < /dev/null & done
