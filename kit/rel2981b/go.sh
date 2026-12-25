#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/t/r2981; O=$S/rel2981b; cd $S; export FIRST=1
q() { local n=$1 dev=$2 kind=$3; shift 3; [ -z "$ONLY" ] || [[ " $ONLY " == *" $n "* ]] || return 0; (TO=${T:-400} DEV=$dev setsid nohup bash $S/far/far.sh $kind $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt) & }
q first quest nodraw ../mt/t_first.js Kfirst tommy:tewkes:roam 1
q hallT quest nodraw ../mt/t_hall.js KhallT karen:tewkes:hangry 1
q fling quest nodraw ../mt/t_hall.js Kfling jimmy:tewkes:fling 1
q hallS quest nodraw ../mt/t_hall.js KhallS tommy:sandybay:hangry 1
q quickT quest nodraw ../mt/t_quick.js KquickT tommy:tewkes:roam
q rss iphone nodraw t_rss.js KRSS
q smokt iphone nodraw t_smoke.js KSMT tewkes hangry
q smoks iphone nodraw t_smoke.js KSMS sandybay roam
q smokq quest nodraw t_smoke.js KSMQ tewkes hangry
q smokp pc nodraw t_smoke.js KSMP tewkes roam
q xgrabT quest nodraw t_xgrab.js KXGT tewkes
q xtap iphone nodraw t_xb_tap.js KXTAP tewkes 0
q xparty iphone nodraw t_xtall.js KXP tewkes party,telly
q seeT quest nodraw t_see_live.js KseeT tewkes
q mapkeyQ quest nodraw t_mapkey.js KmkQ tewkes
q mapkeyP iphone nodraw t_mapkey.js KmkP tewkes
q again iphone nodraw t_jc_mem.js Kagain tewkes roam again 8
q house iphone nodraw t_jc_mem.js Khouse tewkes roam house 6
q houseq quest nodraw t_jc_mem.js Khouseq tewkes roam house 4
q ppS iphone nodraw t_people.js KppS tommy:sandybay:hangry 2
q ppT iphone nodraw t_people.js KppT lisa:tewkes:roam 2 karen
q ppC pc nodraw t_people.js KppC tommy:tewkes:hangry 2
q vrS quest nodraw t_people_vr.js KvrS tommy:sandybay:roam 1
q vrT quest nodraw t_people_vr.js KvrT karen:tewkes:hangry 1
q grS pc nodraw t_greet.js KgrS joan:sandybay:roam
q grT iphone nodraw t_greet.js KgrT jimmy:tewkes:hangry
q mapkeyS iphone nodraw t_mapkey.js KmkS sandybay
q sunkS pc draw t_sunkpic.js KsunkS tommy:sandybay:roam sunk
q houseS iphone nodraw t_jc_mem.js KhouseS sandybay hangry again 6
