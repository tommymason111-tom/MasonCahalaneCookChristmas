#!/bin/bash
# go.sh: every check of the loading, on the far computers. ONLY="names". Results in $S/ld/chk/<name>.txt
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/t/${R:-light}; O=$S/ld/${C:-chk}; cd $S; export FIRST=1
q() { local n=$1 dev=$2; shift 2; [ -z "$ONLY" ] || [[ " $ONLY " == *" $n "* ]] || return 0; rm -f $O/$n.txt; (TO=${T:-400} DEV=$dev setsid nohup bash $S/far/far.sh nodraw $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt) & }
q vrS quest t_people_vr.js CvrS tommy:sandybay:roam 1
q vrT quest t_people_vr.js CvrT karen:tewkes:hangry 1
q vrJ quest t_people_vr.js CvrJ joan:sandybay:roam 2
q hallT quest ../mt/t_hall.js ChallT karen:tewkes:hangry 1
q fling quest ../mt/t_hall.js Cfling jimmy:tewkes:fling 1
q quickT quest ../mt/t_quick.js CquickT tommy:tewkes:roam karen:sandybay:hangry
q first quest ../mt/t_first.js Cfirst 0 4
q laneF quest ../mt/t_lane.js ClaneF lisa:sandybay:fling joan:sandybay:roam jimmy:tewkes:roam
q mapkeyQ quest t_mapkey.js CmkQ tewkes
q mapkeyQS quest t_mapkey.js CmkQS sandybay
q mapkeyP iphone t_mapkey.js CmkP tewkes
q mapkeyS iphone t_mapkey.js CmkS sandybay
q smokt iphone t_smoke.js CSMT tewkes hangry
q smokq quest t_smoke.js CSMQ tewkes roam
q smokqs quest t_smoke.js CSMQS sandybay hangry
q smokp pc t_smoke.js CSMP sandybay roam
q again iphone t_jc_mem.js Cagain tewkes roam again 8
q houseq quest t_jc_mem.js Chouseq tewkes roam house 4
q ppS iphone t_people.js CppS tommy:sandybay:hangry 2
q ppT iphone t_people.js CppT lisa:tewkes:roam 2 karen
q ppC pc t_people.js CppC tommy:tewkes:hangry 2
q grT iphone t_greet.js CgrT jimmy:tewkes:hangry
q go1T quest ../mt/t_go1.js Cgo1T tewkes roam tommy 60
q go1S quest ../mt/t_go1.js Cgo1S sandybay hangry karen 60
q go1F quest ../mt/t_go1.js Cgo1F tewkes fling jimmy 60
