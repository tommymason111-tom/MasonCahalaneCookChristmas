#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/t/sbn; O=$S/rel2102; cd $S; export FIRST=1
q() { local n=$1 dev=$2 kind=$3; shift 3; [ -z "$ONLY" ] || [[ " $ONLY " == *" $n "* ]] || return 0; (TO=${T:-400} DEV=$dev setsid nohup bash $S/far/far.sh $kind $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt) & }
q first quest nodraw ../mt/t_first.js Vfirst tommy:tewkes:roam 1
q hallT quest nodraw ../mt/t_hall.js VhallT karen:tewkes:hangry 1
q fling quest nodraw ../mt/t_hall.js Vfling jimmy:tewkes:fling 1
q hallS quest nodraw ../mt/t_hall.js VhallS tommy:sandybay:hangry 1
q quickT quest nodraw ../mt/t_quick.js VquickT tommy:tewkes:roam
q rss iphone nodraw t_rss.js VRSS
q xgrabT quest nodraw t_xgrab.js VXGT tewkes
q xtap iphone nodraw t_xb_tap.js VXTAP tewkes 0
q xparty iphone nodraw t_xtall.js VXP tewkes party,telly
q seeT quest nodraw t_see_live.js VseeT tewkes
q again iphone nodraw t_jc_mem.js Vagain tewkes roam again 8
q house iphone nodraw t_jc_mem.js Vhouse tewkes roam house 6
q houseq quest nodraw t_jc_mem.js Vhouseq tewkes roam house 4
q ppS iphone nodraw t_people.js VppS tommy:sandybay:hangry 2
q ppT iphone nodraw t_people.js VppT lisa:tewkes:roam 2 karen
q ppC pc nodraw t_people.js VppC tommy:tewkes:hangry 2
q vrS quest nodraw t_people_vr.js VvrS tommy:sandybay:roam 1
q vrT quest nodraw t_people_vr.js VvrT karen:tewkes:hangry 1
q grS pc nodraw t_greet.js VgrS joan:sandybay:roam
q grT iphone nodraw t_greet.js VgrT jimmy:tewkes:hangry
q sunkS pc draw t_sunkpic.js VsunkS tommy:sandybay:roam sunk
q houseS iphone nodraw t_jc_mem.js VhouseS sandybay hangry again 6

q xgrabS quest nodraw t_xgrab.js VXGS sandybay
q xtapS iphone nodraw t_xb_tap.js VXTAPS sandybay 0
q xpartyS iphone nodraw t_xtall.js VXPS sandybay party,telly
q seeS quest nodraw t_see_live.js VseeS sandybay
q houseqS quest nodraw t_jc_mem.js VhouseqS sandybay roam house 4
