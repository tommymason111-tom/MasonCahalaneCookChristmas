#!/bin/bash
# what's come back from the other computers of mine
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; while read i w; do [ -f $S/far/res/$i/code ] && echo "== $i $w: $(cat $S/far/res/$i/code)"; done < $S/wdr/ids.txt
