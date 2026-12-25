#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/t/less; O=$S/rel2982; cd $S; export FIRST=1
q() { local n=$1 dev=$2 kind=$3; shift 3; [ -z "$ONLY" ] || [[ " $ONLY " == *" $n "* ]] || return 0; (TO=${T:-400} DEV=$dev setsid nohup bash $S/far/far.sh $kind $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt) & }
q first quest nodraw ../mt/t_first.js Lfirst tommy:tewkes:roam 1
q hallT quest nodraw ../mt/t_hall.js LhallT karen:tewkes:hangry 1
q fling quest nodraw ../mt/t_hall.js Lfling jimmy:tewkes:fling 1
q hallS quest nodraw ../mt/t_hall.js LhallS tommy:sandybay:hangry 1
q quickT quest nodraw ../mt/t_quick.js LquickT tommy:tewkes:roam
q rss iphone nodraw t_rss.js LRSS
q smokt iphone nodraw t_smoke.js LSMT tewkes hangry
q smoks iphone nodraw t_smoke.js LSMS sandybay roam
q smokq quest nodraw t_smoke.js LSMQ tewkes hangry
q smokp pc nodraw t_smoke.js LSMP tewkes roam
q xgrabT quest nodraw t_xgrab.js LXGT tewkes
q xtap iphone nodraw t_xb_tap.js LXTAP tewkes 0
q xparty iphone nodraw t_xtall.js LXP tewkes party,telly
q seeT quest nodraw t_see_live.js LseeT tewkes
q mapkeyQ quest nodraw t_mapkey.js LmkQ tewkes
q mapkeyP iphone nodraw t_mapkey.js LmkP tewkes
q again iphone nodraw t_jc_mem.js Lagain tewkes roam again 8
q house iphone nodraw t_jc_mem.js Lhouse tewkes roam house 6
q houseq quest nodraw t_jc_mem.js Lhouseq tewkes roam house 4
q ppS iphone nodraw t_people.js LppS tommy:sandybay:hangry 2
q ppT iphone nodraw t_people.js LppT lisa:tewkes:roam 2 karen
q ppC pc nodraw t_people.js LppC tommy:tewkes:hangry 2
q vrS quest nodraw t_people_vr.js LvrS tommy:sandybay:roam 1
q vrT quest nodraw t_people_vr.js LvrT karen:tewkes:hangry 1
q grS pc nodraw t_greet.js LgrS joan:sandybay:roam
q grT iphone nodraw t_greet.js LgrT jimmy:tewkes:hangry
q mapkeyS iphone nodraw t_mapkey.js LmkS sandybay
q sunkS pc draw t_sunkpic.js LsunkS tommy:sandybay:roam sunk
q houseS iphone nodraw t_jc_mem.js LhouseS sandybay hangry again 6
