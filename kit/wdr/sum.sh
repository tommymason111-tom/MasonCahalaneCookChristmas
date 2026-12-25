#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; for i in "$@"; do f=$i; [ -f $S/far/res/$i/log.txt ] && f=$S/far/res/$i/log.txt; grep -E " at \{|OURS|to [0-9]+ s: ours" $f | cut -c1-250; grep -E "^[A-Za-z0-9]+ [0-9]+s    [0-9.]+ ms at .*(wardrobe|wood_|away)" $f | head -5 | cut -c1-210; done
