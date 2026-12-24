#!/bin/bash
# release checks on the laid-out test page: two that don't draw at a time (crew.sh does the queueing)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/site/quest; O=$S/rel276; M=../mt
N=0
r() { local out=$1 dev=$2 kind=$3; shift 3; N=$((N + 1)); local lk=$((N % 3 + 1)); ( [ -n "$THR" ] && export THR; TO=${TO:-400} DEV=$dev LK=$lk bash $S/far/far.sh $kind $Q "$@" > $O/$out.txt 2>&1; echo "exit $?" >> $O/$out.txt ) & }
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
t() { local n=$1; shift; ( bash $S/far/far.sh nodraw $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt ) & }
TO=400 DEV=iphone t block /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/tr_block.js IBLOCK
TO=400 DEV=pc t heli /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/tr_heli.js HELI
TO=400 DEV=pc t van /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/tr_van.js VAN
TO=330 DEV=pc t wreck /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/tr_wreck.js wreck
TO=400 DEV=quest t troublevr /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/tr_xr.js XR
TO=330 DEV=pc t over /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/crw_over.js over sandybay
TO=330 DEV=quest t crashvr /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/crw_xr.js xrS sandybay
SX=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad TO=400 DEV=quest t npcvr /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_npc_vr.js npcvrb sandybay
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
TO=320 DEV=quest t gunsvr /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/t_gg_vr.js VRREST - wheel,ring,carwheel
wait; echo done > $O/all.txt
