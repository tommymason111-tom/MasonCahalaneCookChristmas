#!/bin/bash
# release checks on the laid-out test page: two that don't draw at a time (crew.sh does the queueing)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/t/walk; O=$S/rel2870; M=../mt
N=0; export FIRST=1
want() { [[ "$1" =~ ^(quick|strips|smoks|smokq|npc|again|house|mapkey_|merge3|barvr|barph|fightph|rss|who|chase|heli|van|gunsph|gunsvr|gunscar|share|chairs|sway|tree|juke|lightsph|doorsvr|darts|clubtvph|bingoph|blindsph|poolph|poolvr|pgleave|pooltable|pint|bartex|wk_|ro_|rt_|iw_|dt_|bl|perf_iphone|signs) ]]; }
r() { want $1 || return 0; local out=$1 dev=$2 kind=$3; shift 3; N=$((N + 1)); local lk=$((N % 3 + 1)); ( [ -n "$THR" ] && export THR; TO=${TO:-400} DEV=$dev LK=$lk bash $S/far/far.sh $kind $Q "$@" > $O/$out.txt 2>&1; echo "exit $?" >> $O/$out.txt ) & }
THR=1 r strips quest nodraw $M/t_strips.js STRIPS
THR=1 r quick quest nodraw $M/t_quick.js QUICK tommy:sandybay:roam
THR=1 r chase quest nodraw $M/t_chase.js CHASE
r rss iphone nodraw t_rss.js RSS
r who pc nodraw t_dream_who.js WHO
r merge3 pc nodraw $M/t_merge3.js M3 1 tommy:sandybay:roam
r barrier pc nodraw $M/t_barrier.js BAR
r story pc nodraw t_story.js STORY quick
r jumph iphone nodraw t_jump.js JH phone tewkes hangry
r dpool iphone nodraw t_dk_pool.js POOL
r smokt iphone nodraw t_smoke.js SMT tewkes hangry
r ride pc draw t_ridedraw.js RIDE
r storyvr quest nodraw t_story_vr.js STORYVR
r smoks iphone nodraw t_smoke.js SMS sandybay roam
r smokq quest nodraw t_smoke.js SMQ sandybay hangry
r swing pc draw t_swing.js SWR rel joan,paul,jimmy
t() { want $1 || return 0; local n=$1; shift; ( bash $S/far/far.sh nodraw $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt ) & }
TO=400 DEV=iphone t block /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/tr_block.js IBLOCK
TO=400 DEV=pc t heli /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/tr_heli.js HELI
TO=400 DEV=pc t van /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/tr_van.js VAN
TO=330 DEV=pc t wreck /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/tr_wreck.js wreck
TO=400 DEV=quest t troublevr /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/tr_xr.js XR
TO=330 DEV=pc t over /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/crw_over.js over sandybay
TO=330 DEV=quest t crashvr /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/crw_xr.js xrS sandybay
SX=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad TO=400 DEV=quest t npcvr /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_npc_vr2.js npcvrb sandybay
TO=330 DEV=iphone t npcph /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_npc_phone.js npcph sandybay hettie
TO=330 DEV=quest t barvr /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_dk_barvr.js VRB sunrise,gandt,shirley 0
TO=400 DEV=iphone t barph /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_dk_barph.js PH
TO=400 DEV=iphone t pooltable /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_clubtap.js clubtap
TO=600 DEV=quest t radarvr /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_radar_vr.js nx_vr sandybay 0
TO=330 DEV=quest t fightvr /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_ff_vr.js VRS sandybay
TO=330 DEV=iphone t fightph /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_ff_ten.js TENS sandybay roam 10
TO=330 DEV=quest t chatvr /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_ch_vr.js chvr sandybay
TO=330 DEV=iphone t chatph /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_ch_page.js chpagei sandybay ryan
TO=330 DEV=quest t beervr /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_tip_vr.js TIPVS sandybay 0
TO=420 DEV=iphone t beerph /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_tip_flat.js TIPPH tewkes - flat
TO=300 DEV=pc t spin /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_gp_spin.js spin
TO=320 DEV=iphone t gunsph /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_gg_page.js PAGE -
TO=320 DEV=quest t gunsvr /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_gg_vr.js VRREST - wheel,ring
TO=320 DEV=quest t gunscar $S/thg/t_gg_vr.js VRCW - carwheel
# the police's first and second going, everything eaten (as I ran them by hand for 2.76.0)
TO=330 DEV=iphone t eatiphone $S/thg/t_food_eat.js EATiphone sandybay
TO=330 DEV=pc t eatpc $S/thg/t_food_eat.js EATpc tewkes
# the surprises, and hands with all of them loaded
TO=260 DEV=quest t xgrabS $S/thg/t_xgrab.js XG sandybay
TO=260 DEV=quest t xgrabT $S/thg/t_xgrab.js XG tewkes
TO=330 DEV=pc t xcase $S/thg/t_xb_case.js XC sandybay 0
TO=400 DEV=quest t xcasevr $S/thg/t_xb_vr.js XV tewkes 0
TO=400 DEV=iphone t xtap $S/thg/t_xb_tap.js XTAP tewkes 0
TO=400 DEV=pc t xwood $S/thg/t_wl_wood.js XW sandybay 0
TO=400 DEV=quest t xwoodvr $S/thg/t_wl_woodvr.js XWV sandybay 0
TO=330 DEV=iphone t xglobe $S/thg/t_wl_globe.js XGL tewkes 0
TO=400 DEV=iphone t xparty $S/thg/t_xtall.js XT sandybay party,telly
TO=400 DEV=quest t xtellyvr $S/thg/t_xtvr.js XTV tewkes 0
TO=330 DEV=iphone t xsugar $S/thg/t_food_sugar.js XS sandybay
TO=600 DEV=quest t xsugarvr $S/thg/t_food_vr.js XSV tewkes
TO=400 DEV=quest t xscanvr $S/thg/t_bp_vrw.js XBV - scan,wrap sandybay
TO=400 DEV=iphone t xscanph $S/thg/t_bp_tap.js XBT tewkes 0
TO=400 DEV=pc t xshiny $S/thg/t_xf.js XFS shiny sandybay 0
TO=400 DEV=iphone t xshinyph $S/thg/t_xf.js XFT shiny tewkes 0
TO=400 DEV=pc t xdig $S/thg/t_xf.js XFD dig tewkes 0
TO=400 DEV=quest t xmopvr $S/thg/t_xfl_vr.js XFV sandybay 0
TO=400 DEV=quest t xparkvr $S/thg/t_xpk_vr.js XPV
TO=400 DEV=iphone t xparkph $S/thg/t_xpk_phone.js XPP roam
TO=400 DEV=pc t xparkpool $S/thg/t_xpk_pool.js XPO stars,pool sandybay
TO=400 DEV=pc t xride $S/thg/t_xpk_ride.js XPR 0
TO=330 DEV=quest t xhuman $S/thg/t_human.js HUM
# new in 2.78.0: the pint, the darts, the tellies, the mince pie, the cheats' new home, Paul's car
TO=400 DEV=quest t pintvr $S/thg/t_dk_pintvr.js PV - 1
TO=400 DEV=iphone t pintph $S/thg/t_dk_pintph.js Piphone -5.3
TO=300 DEV=quest t dartsvr $S/thg/t_ct_dvr.js CTV1
TO=300 DEV=iphone t dartsph $S/thg/t_ct_darts.js CTD2
TO=300 DEV=quest t clubtvvr $S/thg/t_ct_telly.js CTT3 vr
TO=300 DEV=iphone t clubtvph $S/thg/t_ct_telly.js CTT2
TO=560 DEV=quest t morevr $S/thg/t_dk_morevr.js mvr - 1
TO=560 DEV=iphone t moreph $S/thg/t_dk_moreph.js mph
TO=300 DEV=quest t chairsvr $S/thg/t_ct_chairs.js CTC2 vr
TO=300 DEV=iphone t chairsph $S/thg/t_ct_chairs.js CTC3
TO=450 DEV=quest t poolvr $S/thg/t_poolvr.js poolvrn 0
TO=450 DEV=iphone t poolph $S/thg/t_poolph.js poolph 1
TO=600 DEV=iphone t pieph $S/thg/t_food_pie.js ypie sandybay
TO=600 DEV=pc t piemix $S/thg/t_food_mix.js ymix sandybay
TO=600 DEV=quest t pievr $S/thg/t_food_vr.js PVS sandybay
TO=500 DEV=quest t cheatvr $S/thg/t_xtvr.js xv sandybay 1 cheats,pick
TO=500 DEV=iphone t cheatph $S/thg/t_xtall.js xc tewkes telly,cheats roam
TO=400 DEV=pc t bmws $S/thg/t_bmw_crash.js crash sandybay
TO=400 DEV=pc t bmwt $S/thg/t_bmw_crash.js crasht tewkes
for d in iphone quest; do
TO=700 DEV=$d t mix0$d $S/thg/t_jc_clash.js mix0$d sandybay mix:party+fight,mix:selfie+beach,mix:sugar+party+moon+steal,mid:telly
TO=700 DEV=$d t mix1$d $S/thg/t_jc_clash.js mix1$d tewkes mix:party+wood,mix:beer+beach,mix:sit+beach,mid:selfie
done
# new in 2.79.0: a whole game of pool, away from it and back, the taps
TO=800 DEV=iphone t pgph $S/thg/t_pg_ph.js pgph sophie 1 1 0
TO=800 DEV=quest t pgvr $S/thg/t_pg_vr.js pgvr jimmy 0
TO=600 DEV=iphone t pgleave $S/thg/t_pg_leave.js pgleave
TO=700 DEV=iphone t pgback $S/thg/t_pg_back.js pgback roam
TO=600 DEV=pc t tapsS $S/thg/t_tp_flat.js tapsS sandybay
TO=600 DEV=pc t tapsT $S/thg/t_tp_flat.js tapsT tewkes
TO=600 DEV=quest t tapsvr $S/thg/t_tp_vr.js tapsvr sandybay
TO=600 DEV=iphone t tapsph $S/thg/t_tp_ph.js tapsph sandybay
# new in 2.80.0: the neighbours who share a model, the clubhouse doors, lights and jukebox, the food fight's space
for d in iphone quest pc; do
TO=400 DEV=$d t share$d $S/thg/t_npc_share.js share$d
done
TO=600 DEV=quest t doorsvr $S/thg/t_ct_doors.js doorsvr vr
TO=600 DEV=iphone t doorsph $S/thg/t_ct_doors.js doorsph
TO=600 DEV=quest t lightsvr $S/thg/t_ct_lights.js lightsvr vr
TO=600 DEV=iphone t lightsph $S/thg/t_ct_lights.js lightsph
TO=600 DEV=quest t jukevr $S/thg/t_ct_juke.js jukevr vr
TO=600 DEV=iphone t jukeph $S/thg/t_ct_juke.js jukeph
TO=600 DEV=pc t bartex $S/thg/t_dk_tex6.js bartex
TO=500 DEV=quest t fanvr $S/thg/t_ct_fan.js fanvr vr
TO=500 DEV=iphone t fanph $S/thg/t_ct_fan.js fanph
# new in 2.81.0: the see-through cars, the freeze fix, the swinging things, the signs, and memory over many restarts and house changes
TO=700 DEV=quest t seeS $S/thg/t_see_live.js seeS sandybay
TO=700 DEV=quest t seeT $S/thg/t_see_live.js seeT tewkes
TO=800 DEV=iphone t seemodes $S/thg/t_see_modes.js seemodes
for d in quest iphone; do
TO=500 DEV=$d t stop$d $S/thg/t_see_stop.js stop$d sandybay
TO=2400 DEV=$d t again$d $S/thg/t_jc_mem.js again$d sandybay roam again 20
TO=2400 DEV=$d t house$d $S/thg/t_jc_mem.js house$d sandybay roam house 20
done
TO=500 DEV=quest t swayvr $S/thg/t_ct_sway.js swayvr vr
TO=500 DEV=iphone t swayph $S/thg/t_ct_sway.js swayph
TO=900 DEV=pc t signs $S/thg/crw_signs.js signs
TO=500 DEV=quest t treevr $S/thg/t_ct_tree.js treevr vr
TO=500 DEV=iphone t treeph $S/thg/t_ct_tree.js treeph
TO=500 DEV=quest t blindsvr $S/thg/t_ct_blinds.js blindsvr vr
TO=500 DEV=iphone t blindsph $S/thg/t_ct_blinds.js blindsph
TO=600 DEV=quest t bingovr $S/thg/t_ct_bingo.js bingovr vr
TO=600 DEV=iphone t bingoph $S/thg/t_ct_bingo.js bingoph
# new in 2.82.0: the coats and the wardrobe clothes (the car hops and the smoother first minute go in here when they come)
for d in quest iphone; do for h in tewkes sandybay; do TO=600 DEV=$d t hung_${h}_$d $S/thg/t_hung.js hung_${h}_$d $h; done; done
for d in quest iphone; do for h in tewkes sandybay; do TO=1700 DEV=$d t hop_${h}_$d $S/thg/crw_hop.js hop_${h}_$d $h 3 11 30 72 all; done; TO=900 DEV=$d t hits_$d $S/thg/crw_hits.js hits_$d tewkes; done
TO=900 DEV=iphone t shove $S/thg/crw_shove.js shove
for d in quest iphone; do for h in tewkes sandybay; do TO=1200 DEV=$d t mapkey_${h}_$d $S/thg/t_mapkey.js mapkey_${h}_$d $h; done; done
TO=2400 DEV=quest t nav_s $S/thg/t_navclear.js nav_s sandybay 8 both
TO=2400 DEV=iphone t nav_t $S/thg/t_navclear.js nav_t tewkes 8 both
# new in 2.83.0: a phone's sat nav and lever in their own places, the pool line, the jump and what a car knocks over
TO=400 DEV=iphone t carpicsU $S/thg/t_phdrive.js carpicsU taps captur,juke,bmw,ecosport 390x844,844x390
TO=400 DEV=iphone t carpicsB $S/thg/t_phdrive.js carpicsB taps captur,juke,bmw,ecosport 430x932,932x430
TO=400 DEV=iphone t cartaps $S/thg/t_dc_ph.js cartaps $S/nav/dcph.jpg
TO=400 DEV=iphone t poolring $S/thg/t_poolring.js poolring 1 390 844
# 2.84.0 and 2.85.0: the jump, the clubhouse doors shut, what a car knocks over, and it all put back
for h in sandybay tewkes; do for d in iphone pc quest; do TO=700 DEV=$d t over_${h}_$d $S/thg/t_jumpover.js over_${h}_$d $h; done; done
TO=400 DEV=iphone t doorshut $S/thg/t_doorshut.js doorshut
TO=900 DEV=pc t backS $S/thg/fx_back.js backS sandybay 90
TO=900 DEV=pc t backT $S/thg/fx_back.js backT tewkes 60
for d in iphone quest; do TO=700 DEV=$d t perf_$d $S/thg/crw_perf.js perf_$d sandybay; done
# new in 2.86.0: people out for a walk, and cars hitting them
for d in iphone quest pc; do
TO=400 DEV=$d t wk_$d $S/thg/t_walkers.js wk_$d 2
TO=400 DEV=$d t ro_$d $S/thg/t_ranover.js ro_$d sandybay 2,6,10,13.4
TO=400 DEV=$d t rt_$d $S/thg/t_ranover.js rt_$d tewkes 2,6,12
TO=400 DEV=$d t iw_$d $S/thg/t_inway.js iw_$d
done
for a in "a iphone 90 9" "b quest 90 13" "c iphone 90 4" "d pc 60 9"; do set -- $a; TO=400 DEV=$2 t dt_$1 $S/thg/t_drivethru.js dt_$1 $3 $4; done
# new in 2.87.0: what else goes over at the clubhouse
for a in "ph iphone" "vr quest" "pc pc"; do set -- $a; for k in guns out time; do TO=560 DEV=$2 t bl${k}_$1 $S/thg/bl_$k.js $1; done; done
wait; echo done > $O/all.txt
