#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/t/_next; O=$S/rel2971; cd $S; export FIRST=1
q() { local n=$1 dev=$2 kind=$3; shift 3; [ -z "$ONLY" ] || [[ " $ONLY " == *" $n "* ]] || return 0; (TO=${T:-400} DEV=$dev setsid nohup bash $S/far/far.sh $kind $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt) & }
q first quest nodraw ../mt/t_first.js Gfirst tommy:tewkes:roam 1
q hallT quest nodraw ../mt/t_hall.js GhallT karen:tewkes:hangry 1
q fling quest nodraw ../mt/t_hall.js Gfling jimmy:tewkes:fling 1
q hallS quest nodraw ../mt/t_hall.js GhallS tommy:sandybay:hangry 1
q quickT quest nodraw ../mt/t_quick.js GquickT tommy:tewkes:roam
q rss iphone nodraw t_rss.js GRSS
q smokt iphone nodraw t_smoke.js GSMT tewkes hangry
q smoks iphone nodraw t_smoke.js GSMS sandybay roam
q smokq quest nodraw t_smoke.js GSMQ tewkes hangry
q smokp pc nodraw t_smoke.js GSMP tewkes roam
q xgrabT quest nodraw t_xgrab.js GXGT tewkes
q xtap iphone nodraw t_xb_tap.js GXTAP tewkes 0
q xparty iphone nodraw t_xtall.js GXP tewkes party,telly
q seeT quest nodraw t_see_live.js GseeT tewkes
q mapkeyQ quest nodraw t_mapkey.js GmkQ tewkes
q mapkeyP iphone nodraw t_mapkey.js GmkP tewkes
q again iphone nodraw t_jc_mem.js Gagain tewkes roam again 8
q house iphone nodraw t_jc_mem.js Ghouse tewkes roam house 6
q houseq quest nodraw t_jc_mem.js Ghouseq tewkes roam house 4
q ppS iphone nodraw t_people.js GppS tommy:sandybay:hangry 2
q ppT iphone nodraw t_people.js GppT lisa:tewkes:roam 2 karen
q ppC pc nodraw t_people.js GppC tommy:tewkes:hangry 2
q vrS quest nodraw t_people_vr.js GvrS tommy:sandybay:roam 1
q vrT quest nodraw t_people_vr.js GvrT karen:tewkes:hangry 1
q grS pc nodraw t_greet.js GgrS joan:sandybay:roam
q grT iphone nodraw t_greet.js GgrT jimmy:tewkes:hangry
q mapkeyS iphone nodraw t_mapkey.js GmkS sandybay
q sunkS pc draw t_sunkpic.js GsunkS tommy:sandybay:roam sunk
q houseS iphone nodraw t_jc_mem.js GhouseS sandybay hangry again 6
