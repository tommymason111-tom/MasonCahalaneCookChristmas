#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/t/light; O=$S/rel2970b; cd $S; export FIRST=1
q() { local n=$1 dev=$2 kind=$3; shift 3; [ -z "$ONLY" ] || [[ " $ONLY " == *" $n "* ]] || return 0; (TO=${T:-400} DEV=$dev setsid nohup bash $S/far/far.sh $kind $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt) & }
q first quest nodraw ../mt/t_first.js Ffirst tommy:tewkes:roam 1
q hallT quest nodraw ../mt/t_hall.js FhallT karen:tewkes:hangry 1
q fling quest nodraw ../mt/t_hall.js Ffling jimmy:tewkes:fling 1
q hallS quest nodraw ../mt/t_hall.js FhallS tommy:sandybay:hangry 1
q quickT quest nodraw ../mt/t_quick.js FquickT tommy:tewkes:roam
q rss iphone nodraw t_rss.js FRSS
q smokt iphone nodraw t_smoke.js FSMT tewkes hangry
q smoks iphone nodraw t_smoke.js FSMS sandybay roam
q smokq quest nodraw t_smoke.js FSMQ tewkes hangry
q smokp pc nodraw t_smoke.js FSMP tewkes roam
q xgrabT quest nodraw t_xgrab.js FXGT tewkes
q xtap iphone nodraw t_xb_tap.js FXTAP tewkes 0
q xparty iphone nodraw t_xtall.js FXP tewkes party,telly
q seeT quest nodraw t_see_live.js FseeT tewkes
q mapkeyQ quest nodraw t_mapkey.js FmkQ tewkes
q mapkeyP iphone nodraw t_mapkey.js FmkP tewkes
q again iphone nodraw t_jc_mem.js Fagain tewkes roam again 8
q house iphone nodraw t_jc_mem.js Fhouse tewkes roam house 6
q houseq quest nodraw t_jc_mem.js Fhouseq tewkes roam house 4
q ppS iphone nodraw t_people.js FppS tommy:sandybay:hangry 2
q ppT iphone nodraw t_people.js FppT lisa:tewkes:roam 2 karen
q ppC pc nodraw t_people.js FppC tommy:tewkes:hangry 2
q vrS quest nodraw t_people_vr.js FvrS tommy:sandybay:roam 1
q vrT quest nodraw t_people_vr.js FvrT karen:tewkes:hangry 1
q grS pc nodraw t_greet.js FgrS joan:sandybay:roam
q grT iphone nodraw t_greet.js FgrT jimmy:tewkes:hangry
q mapkeyS iphone nodraw t_mapkey.js FmkS sandybay
q sunkS pc draw t_sunkpic.js FsunkS tommy:sandybay:roam sunk
q houseS iphone nodraw t_jc_mem.js FhouseS sandybay hangry again 6
