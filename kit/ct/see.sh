#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; for n in $(seq 1 ${W:-47}); do k=1; for l in "$@"; do [ -f $S/ct/o_$l.txt ] || k=0; done; [ $k = 1 ] && break; sleep 2; done
for l in "$@"; do echo "##### $l"; [ -f $S/ct/o_$l.txt ] || { echo "not back yet"; continue; }; grep -v "strips could\|PIXEL_PACK\|^ *at " $S/ct/o_$l.txt | sed "s/^$l //" | cut -c1-${CUT:-1100}; done
