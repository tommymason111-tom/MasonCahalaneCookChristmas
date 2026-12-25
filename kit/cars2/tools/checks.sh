#!/bin/bash
# checks.sh TAG : everything that has to go on working, on the far computers
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; L=$S/cars2/logs; g=$1; go() { n=$1; d=$2; shift 2; ( DEV=$d FIRST=1 TO=900 setsid nohup bash $S/far/far.sh draw $S/t/title "$@" > $L/$g-$n.txt 2>&1 & ); }
go smq quest t_smoke.js $g-smq sandybay roam; go smt quest t_smoke.js $g-smt tewkes roam; go smi iphone t_smoke.js $g-smi sandybay hangry; go smp pc t_smoke.js $g-smp tewkes fling
go hits pc crw_hits.js $g-hits sandybay; go hitt pc crw_hits.js $g-hitt tewkes; go bc pc t_bmw_crash.js $g-bc; go ck pc ck_car.js $g-ck; go fx pc fx_car.js $g-fx; go pol pc t_police.js $g-pol; go cost quest cr_cost.js cost_$g
