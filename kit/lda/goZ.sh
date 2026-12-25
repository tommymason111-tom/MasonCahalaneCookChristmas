#!/bin/bash
# go.sh: every check of the loading, on the far computers. ONLY="names". Results in $S/ld/chk/<name>.txt
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/t/${R:-light}; O=$S/ld/${C:-chk}; cd $S; export FIRST=1
q() { local n=$1 dev=$2; shift 2; [ -z "$ONLY" ] || [[ " $ONLY " == *" $n "* ]] || return 0; rm -f $O/$n.txt; (TO=${T:-400} DEV=$dev setsid nohup bash $S/far/far.sh nodraw $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt) & }
q vrS quest t_people_vr.js ZvrS tommy:sandybay:roam 1
q vrT quest t_people_vr.js ZvrT karen:tewkes:hangry 1
q vrJ quest t_people_vr.js ZvrJ joan:sandybay:roam 2
q hallT quest ../mt/t_hall.js ZhallT karen:tewkes:hangry 1
q fling quest ../mt/t_hall.js Zfling jimmy:tewkes:fling 1
q quickT quest ../mt/t_quick.js ZquickT tommy:tewkes:roam karen:sandybay:hangry
q first quest ../mt/t_first.js Zfirst 0 4
q laneF quest ../mt/t_lane.js ZlaneF lisa:sandybay:fling joan:sandybay:roam jimmy:tewkes:roam
q mapkeyQ quest t_mapkey.js ZmkQ tewkes
q mapkeyQS quest t_mapkey.js ZmkQS sandybay
q mapkeyP iphone t_mapkey.js ZmkP tewkes
q mapkeyS iphone t_mapkey.js ZmkS sandybay
q smokt iphone t_smoke.js ZSMT tewkes hangry
q smokq quest t_smoke.js ZSMQ tewkes roam
q smokqs quest t_smoke.js ZSMQS sandybay hangry
q smokp pc t_smoke.js ZSMP sandybay roam
q again iphone t_jc_mem.js Zagain tewkes roam again 8
q houseq quest t_jc_mem.js Zhouseq tewkes roam house 4
q ppS iphone t_people.js ZppS tommy:sandybay:hangry 2
q ppT iphone t_people.js ZppT lisa:tewkes:roam 2 karen
q ppC pc t_people.js ZppC tommy:tewkes:hangry 2
q grT iphone t_greet.js ZgrT jimmy:tewkes:hangry
q go1T quest ../mt/t_go1.js Zgo1T tewkes roam tommy 60
q go1S quest ../mt/t_go1.js Zgo1S sandybay hangry karen 60
q go1F quest ../mt/t_go1.js Zgo1F tewkes fling jimmy 60
