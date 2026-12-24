#!/bin/bash
# the ones that touch what was mended (the mop's button), first in the line
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/site/quest; O=$S/rel277
for n in xtap xscanvr xscanph xshiny xshinyph xmopvr xparty xtellyvr mix0iphone mix1iphone xdig xparkph; do L=$(grep -E "^TO=[0-9]+ DEV=[a-z]+ t $n " $O/go.sh); [ -z "$L" ] && { echo "no $n"; continue; }; echo "$L"; done > $O/again.list
t() { local n=$1; shift; ( FIRST=1 bash $S/far/far.sh nodraw $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt ) & }
. $O/again.list
for h in sandybay:mix0 tewkes:mix1; do :; done
TO=700 DEV=iphone t mix0iphone $S/thg/t_jc_clash.js mix0iphone sandybay mix:party+fight,mix:selfie+beach,mix:sugar+party+moon+steal,mid:telly
TO=700 DEV=iphone t mix1iphone $S/thg/t_jc_clash.js mix1iphone tewkes mix:party+wood,mix:beer+beach,mix:sit+beach,mid:selfie
wait; echo done > $O/again.txt.done
