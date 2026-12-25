#!/bin/bash
# full2103.sh : every check for 2.103.0 (/dev/shm/j2103), sent in one go. NOT before the lead says the shader list is in. Then:  bash n2103.sh  shows what's back
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; export R=/dev/shm/j2103; n="bash $S/rel2990/now.sh"
[ -n "$(git -C $R status --porcelain)" ] && { echo "folder isn't clean"; exit 1; }
# start-ups, each device, each house
for d in quest iphone pc; do T=400 $n z_sm_${d}_T $d draw t_smoke.js Z${d}T tewkes hangry; T=400 $n z_sm_${d}_S $d draw t_smoke.js Z${d}S sandybay roam; done
# change of house
T=700 OUT=zfp $n z_ch_p pc draw ../li/t_five.js Zchp tommy 2 tewkes high; T=700 OUT=zfq $n z_ch_q quest draw ../li/t_five.js Zchq tommy 1 tewkes medium; T=700 $n z_ch_i iphone nodraw t_jc_mem.js Zchi tewkes roam house 2
# the ready-made map
for d in quest iphone; do for p in tewkes sandybay; do T=700 $n z_mk_${d}_$p $d nodraw t_mapkey.js Zmk$d$p $p; done; done
# traffic
for w in go stand dodge hit theft; do T=600 $n z_trf_$w pc nodraw t_trf_go.js Ztrf$w $w 60; done; T=600 $n z_trf_q quest nodraw t_trf_go.js Ztrfq go 60; T=600 $n z_trf_i iphone nodraw t_trf_go.js Ztrfi go 40
# rockets (theirs), and with the traffic
T=700 $n z_rock_q quest nodraw t_n4_rock.js Zrockq only=RM pics; T=700 $n z_boom pc nodraw jn_boom.js Zboom; T=700 $n z_bmw pc nodraw t_bmw_crash.js Zbmw
# the swimmers with the traffic
for d in quest iphone; do T=700 $n z_dip_$d $d nodraw jn_dip.js Zdip$d; done
# the clubhouse's Christmas, the chairs
T=700 $n z_dc_q quest nodraw dc_play.js Zdcq; T=700 $n z_dc_p pc nodraw dc_play.js Zdcp; T=700 $n z_chair_o quest nodraw jn_shove.js Zchairo zco out 200; T=700 $n z_chair_i quest nodraw jn_shove.js Zchairi zci in 200
# the tellies: the remote picked up on a computer, on a phone and in the headset, and the clubhouse's
T=700 $n z_tv_p pc nodraw t_tl_telly.js Ztvp tewkes zp 1 karen; T=700 $n z_tv_i iphone nodraw t_tl_telly.js Ztvi sandybay zi 0 paul; T=700 $n z_tv_q quest nodraw jn_tl_tvvr.js Ztvq sandybay 0; T=700 $n z_tv_c quest nodraw t_ct_telly.js Ztvc vr
