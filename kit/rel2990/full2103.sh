#!/bin/bash
# full2103.sh go | starts : what decides whether 2.103.0 (/dev/shm/j2103) can go live.  go: all but the start-ups.  starts: those, once 2.102.0's shader list is in.   bash n2103.sh  shows what's back
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; export R=/dev/shm/j2103; n="bash $S/rel2990/r.sh"
[ -n "$(git -C $R status --porcelain)" ] && { echo "folder isn't clean"; exit 1; }
if [ "$1" = starts ]; then for d in quest iphone pc; do T=400 $n z_sm_${d}_T $d draw t_smoke.js Z${d}T tewkes hangry; T=400 $n z_sm_${d}_S $d draw t_smoke.js Z${d}S sandybay roam; done; exit; fi
[ "$1" = go ] || exit 1
# in the headset
T=600 $n z_trf_q quest nodraw t_trf_go.js Ztrfq go 60; T=700 $n z_dc_q quest nodraw dc_play.js Zdcq; T=700 OUT=zfq $n z_ch_q quest draw ../li/t_five.js Zchq tommy 1 tewkes medium
T=700 $n z_rock_q quest nodraw t_n4_rock.js Zrockq only=RM pics; T=700 $n z_chair_o quest nodraw jn_shove.js Zchairo zco out 200
T=700 $n z_tv_q quest nodraw jn_tl_tvvr.js Ztvq sandybay 0; T=700 $n z_tv_c quest nodraw t_ct_telly.js Ztvc vr; for p in tewkes sandybay; do T=700 $n z_mk_q_$p quest nodraw t_mapkey.js Zmkq$p $p; done
# on a computer: the remote picked up, a change of house, a neighbour's car hit and taken, Paul's BMW
T=700 $n z_tv_p pc nodraw t_tl_telly.js Ztvp tewkes zp 1 karen; T=700 OUT=zfp $n z_ch_p pc draw ../li/t_five.js Zchp tommy 1 tewkes high; for w in hit theft; do T=600 $n z_trf_$w pc nodraw t_trf_go.js Ztrf$w $w 60; done; T=700 $n z_bmw pc nodraw t_bmw_crash.js Zbmw
# on a phone
T=700 $n z_dip_i iphone nodraw jn_dip.js Zdipi; T=700 $n z_ch_i iphone nodraw t_jc_mem.js Zchi tewkes roam house 2
