#!/bin/bash
# 2.84.0 (the jump): what it touches, on the stamped tree
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/t/_next; O=$S/rel284/a; export FIRST=1
t() { local n=$1; shift; ( bash $S/far/far.sh nodraw $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt ) & }
for h in sandybay tewkes; do for d in iphone pc quest; do TO=600 DEV=$d t over_${h}_$d $S/thg/t_jumpover.js over_${h}_$d $h; done; done
TO=400 DEV=iphone t jumpF $S/thg/t_jump.js jumpF phone sandybay fling
TO=400 DEV=iphone t jumpH $S/thg/t_jump.js jumpH phone tewkes hangry
TO=400 DEV=quest t jumpQ $S/thg/t_jump.js jumpQ quest sandybay roam
TO=400 DEV=quest t smq $S/thg/t_smoke.js smq sandybay hangry
TO=400 DEV=iphone t smp $S/thg/t_smoke.js smp sandybay roam
TO=400 DEV=pc t smc $S/thg/t_smoke.js smc tewkes roam
TO=400 DEV=iphone t smf $S/thg/t_smoke.js smf sandybay fling
TO=500 DEV=quest t cheatvr $S/thg/t_xtvr.js xv sandybay 1 cheats,pick
TO=500 DEV=iphone t cheatph $S/thg/t_xtall.js xc tewkes telly,cheats roam
TO=400 DEV=pc t mapk $S/thg/t_mapkey.js mapk
TO=600 DEV=quest t doorsvr $S/thg/t_ct_doors.js doorsvr vr
TO=400 DEV=iphone t dpool $S/thg/t_dk_pool.js POOL
wait
