#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/t/joina; O=$S/rel2990; cd $S; export FIRST=1
q() { local n=$1 dev=$2 kind=$3; shift 3; [ -z "$ONLY" ] || [[ " $ONLY " == *" $n "* ]] || return 0; (TO=${T:-400} DEV=$dev setsid nohup bash $S/far/far.sh $kind $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt) & }
q first quest nodraw ../mt/t_first.js Nfirst tommy:tewkes:roam 1
q hallT quest nodraw ../mt/t_hall.js NhallT karen:tewkes:hangry 1
q fling quest nodraw ../mt/t_hall.js Nfling jimmy:tewkes:fling 1
q hallS quest nodraw ../mt/t_hall.js NhallS tommy:sandybay:hangry 1
q quickT quest nodraw ../mt/t_quick.js NquickT tommy:tewkes:roam
q rss iphone nodraw t_rss.js NRSS
q smokt iphone nodraw t_smoke.js NSMT tewkes hangry
q smoks iphone nodraw t_smoke.js NSMS sandybay roam
q smokq quest nodraw t_smoke.js NSMQ tewkes hangry
q smokp pc nodraw t_smoke.js NSMP tewkes roam
q xgrabT quest nodraw t_xgrab.js NXGT tewkes
q xtap iphone nodraw t_xb_tap.js NXTAP tewkes 0
q xparty iphone nodraw t_xtall.js NXP tewkes party,telly
q seeT quest nodraw t_see_live.js NseeT tewkes
q mapkeyQ quest nodraw t_mapkey.js NmkQ tewkes
q mapkeyP iphone nodraw t_mapkey.js NmkP tewkes
q again iphone nodraw t_jc_mem.js Nagain tewkes roam again 8
q house iphone nodraw t_jc_mem.js Nhouse tewkes roam house 6
q houseq quest nodraw t_jc_mem.js Nhouseq tewkes roam house 4
q ppS iphone nodraw t_people.js NppS tommy:sandybay:hangry 2
q ppT iphone nodraw t_people.js NppT lisa:tewkes:roam 2 karen
q ppC pc nodraw t_people.js NppC tommy:tewkes:hangry 2
q vrS quest nodraw t_people_vr.js NvrS tommy:sandybay:roam 1
q vrT quest nodraw t_people_vr.js NvrT karen:tewkes:hangry 1
q grS pc nodraw t_greet.js NgrS joan:sandybay:roam
q grT iphone nodraw t_greet.js NgrT jimmy:tewkes:hangry
q mapkeyS iphone nodraw t_mapkey.js NmkS sandybay
q sunkS pc draw t_sunkpic.js NsunkS tommy:sandybay:roam sunk
q houseS iphone nodraw t_jc_mem.js NhouseS sandybay hangry again 6
T=300
q nv1 quest nodraw t_stuck.js Nnv1 tommy:tewkes:roam 50 30 fir-street
q nv2 quest nodraw t_stuck.js Nnv2 karen:tewkes:hangry 50 30 'family/astc/jimmy|ready/jimmy|family/jimmy'
q nv3 quest nodraw t_stuck.js Nnv3 tommy:sandybay:roam 50 30 things/both.geo
q nv4 quest nodraw t_stuck.js Nnv4 tommy:tewkes:roam 50 30 ready/shaders
T=220
for w in change house toroam tohangry fling toroam2 nanroam T T2 off offlast page pagevr; do q w_$w quest nodraw ../mt/t_ways.js Nw_$w $w; done
