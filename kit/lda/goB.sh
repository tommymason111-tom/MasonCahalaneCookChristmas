#!/bin/bash
# go.sh: every check of the loading, on the far computers. ONLY="names". Results in $S/ld/chk/<name>.txt
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/t/${R:-light}; O=$S/ld/${C:-chk}; cd $S; export FIRST=1
q() { local n=$1 dev=$2; shift 2; [ -z "$ONLY" ] || [[ " $ONLY " == *" $n "* ]] || return 0; rm -f $O/$n.txt; (TO=${T:-400} DEV=$dev setsid nohup bash $S/far/far.sh nodraw $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt) & }
q vrS quest t_people_vr.js BvrS tommy:sandybay:roam 1
q vrT quest t_people_vr.js BvrT karen:tewkes:hangry 1
q vrJ quest t_people_vr.js BvrJ joan:sandybay:roam 2
q hallT quest ../mt/t_hall.js BhallT karen:tewkes:hangry 1
q fling quest ../mt/t_hall.js Bfling jimmy:tewkes:fling 1
q quickT quest ../mt/t_quick.js BquickT tommy:tewkes:roam karen:sandybay:hangry
q first quest ../mt/t_first.js Bfirst 0 4
q laneF quest ../mt/t_lane.js BlaneF lisa:sandybay:fling joan:sandybay:roam jimmy:tewkes:roam
q mapkeyQ quest t_mapkey.js BmkQ tewkes
q mapkeyQS quest t_mapkey.js BmkQS sandybay
q mapkeyP iphone t_mapkey.js BmkP tewkes
q mapkeyS iphone t_mapkey.js BmkS sandybay
q smokt iphone t_smoke.js BSMT tewkes hangry
q smokq quest t_smoke.js BSMQ tewkes roam
q smokqs quest t_smoke.js BSMQS sandybay hangry
q smokp pc t_smoke.js BSMP sandybay roam
q again iphone t_jc_mem.js Bagain tewkes roam again 8
q houseq quest t_jc_mem.js Bhouseq tewkes roam house 4
q ppS iphone t_people.js BppS tommy:sandybay:hangry 2
q ppT iphone t_people.js BppT lisa:tewkes:roam 2 karen
q ppC pc t_people.js BppC tommy:tewkes:hangry 2
q grT iphone t_greet.js BgrT jimmy:tewkes:hangry
q go1T quest ../mt/t_go1.js Bgo1T tewkes roam tommy 60
q go1S quest ../mt/t_go1.js Bgo1S sandybay hangry karen 60
q go1F quest ../mt/t_go1.js Bgo1F tewkes fling jimmy 60
