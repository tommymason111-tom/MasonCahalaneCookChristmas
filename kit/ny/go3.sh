#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; R=$S/t/night; r=$1; go() { FIRST=1 TO=${T:-900} DEV=$1 nohup bash $S/far/far.sh $2 $R $3 $4 "${@:5}" > $S/ny/$4.txt 2>&1 & }
go quest nodraw ny_run.js ny_${r}rq sandybay
go quest nodraw ny_cost.js ny_${r}cs place=sandybay only=step,gard,over
go quest nodraw ny_cost.js ny_${r}ct place=tewkes only=step,gard,across
go iphone draw ny_run.js ny_${r}ri tewkes
go quest nodraw ny_views.js ny_${r}v out=$r place=tewkes only=tw_bed@night,tw_liv@night,tw_kit@night,tw_shed@day+night,tw_gard@night,tw_face@night
sleep 28
