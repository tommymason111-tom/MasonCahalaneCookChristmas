#!/bin/bash
# nothing-broke tests on t-lag (or another tree: OKT=lag0 → results in ok0)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/t/${OKT:-lag}; O=$S/lagw/${OKO:-ok}; mkdir -p $O; W="$1"
t() { local n=$1; [ -n "$W" ] && [[ ! " $W " == *" $n "* ]] && return 0; shift; ( TO=$TO DEV=$DEV PRE=1 FIRST=1 bash $S/far/far.sh nodraw $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt ) & sleep 0.2; }
TO=330 DEV=quest t barvr $S/thg/t_dk_barvr.js VRB sunrise,gandt,shirley 0
TO=400 DEV=iphone t barph $S/thg/t_dk_barph.js PH
TO=400 DEV=quest t pintvr $S/thg/t_dk_pintvr.js PV - 1
TO=400 DEV=iphone t pintph $S/thg/t_dk_pintph.js Piphone -5.3
TO=300 DEV=quest t dartsvr $S/thg/t_ct_dvr.js CTV1
TO=300 DEV=iphone t dartsph $S/thg/t_ct_darts.js CTD2
TO=560 DEV=quest t morevr $S/thg/t_dk_morevr.js mvr - 1
TO=560 DEV=iphone t moreph $S/thg/t_dk_moreph.js mph
TO=300 DEV=quest t chairsvr $S/thg/t_ct_chairs.js CTC2 vr
TO=300 DEV=iphone t chairsph $S/thg/t_ct_chairs.js CTC3
TO=600 DEV=quest t doorsvr $S/thg/t_ct_doors.js doorsvr vr
TO=600 DEV=iphone t swayph $S/thg/t_ct_sway.js swayph
TO=600 DEV=quest t jukevr $S/thg/t_ct_juke.js jukevr vr
TO=400 DEV=quest t xcasevr $S/thg/t_xb_vr.js XV tewkes 0
TO=400 DEV=iphone t wk $S/thg/t_walkers.js wk 2
TO=400 DEV=quest t ro $S/thg/t_ranover.js ro sandybay 2,6,10,13.4
TO=400 DEV=quest t dtq $S/thg/t_drivethru.js dtq 90 13
TO=400 DEV=iphone t dti $S/thg/t_drivethru.js dti 90 9
for a in "ph iphone" "vr quest"; do set -- $a; for k in guns out time; do TO=560 DEV=$2 t bl${k}_$1 $S/thg/bl_$k.js $1; done; done
TO=400 DEV=quest t tubs2 $S/thg/t_tubs2.js tubs2
TO=400 DEV=iphone t tub $S/thg/t_tub.js tub sandybay
TO=400 DEV=quest t tubin $S/thg/t_tubin.js tubin - sandybay roam
TO=600 DEV=quest t mapq $S/thg/t_mapkey.js mapq sandybay
TO=600 DEV=iphone t mapi $S/thg/t_mapkey.js mapi tewkes
TO=1500 DEV=quest t again $S/thg/t_jc_mem.js again sandybay roam again 8
TO=1500 DEV=iphone t house $S/thg/t_jc_mem.js house sandybay roam house 8
wait
