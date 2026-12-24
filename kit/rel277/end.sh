#!/bin/bash
# the last few, on the copy that goes out: what the SIT button's words touch, the van, and the three that were still out
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/site/quest; O=$S/rel277/end; export FIRST=1
t() { local n=$1; shift; ( bash $S/far/far.sh nodraw $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt ) & }
for n in van heli xsugarvr xshiny xshinyph xride xsugar xtap xhuman quick chase xdig; do L=$(grep -hE "^ *TO=[0-9]+ DEV=[a-z]+ t $n " $S/rel277/go.sh); [ -z "$L" ] && echo "no $n" || eval "$L"; done
TO=700 DEV=quest t mix1quest $S/thg/t_jc_clash.js mix1quest tewkes mix:party+wood,mix:beer+beach,mix:sit+beach,mid:selfie
TO=500 DEV=iphone t mix1iphone $S/thg/t_jc_clash.js mix1iphone tewkes mix:party+wood,mid:selfie
wait; echo done > $O/all
