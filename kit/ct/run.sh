#!/bin/bash
# run.sh test 'DEV:LABEL:args' ... : all at once, waits, shows
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; T=$1; shift
for q in "$@"; do IFS=: read -r d l a <<< "$q"; (TO=${TO:-200} DEV=$d bash $S/crew.sh nodraw $S/t/clubthings $T $l $a > $S/ct/o_$l.txt 2>&1; echo "=== done $l" >> $S/ct/o_$l.txt) & done; wait; for q in "$@"; do IFS=: read -r d l a <<< "$q"; echo "##### $l"; grep -v "strips could\|PIXEL_PACK\|^ *at " $S/ct/o_$l.txt | sed "s/^$l //" | cut -c1-${CUT:-1100}; done
