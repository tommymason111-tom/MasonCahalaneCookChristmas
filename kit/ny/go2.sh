#!/bin/bash
# the full round: cost against live (headset, then phone), a whole day in the real game, pictures' draws
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; R=$S/t/night; r=$1; go() { TO=${T:-900} DEV=$1 nohup bash $S/far/far.sh $2 $R $3 $4 "${@:5}" > $S/ny/$4.txt 2>&1 & }
go quest nodraw ny_run.js ny_${r}rq sandybay
go quest nodraw ny_run.js ny_${r}rqt tewkes
go iphone draw ny_run.js ny_${r}ri sandybay
go pc draw ny_run.js ny_${r}rp tewkes
go quest nodraw ny_cost.js ny_${r}cs1 place=sandybay only=step,gard,road
go quest nodraw ny_cost.js ny_${r}cs2 place=sandybay only=over,long,club
go quest nodraw ny_cost.js ny_${r}ct1 place=tewkes only=step,gard,deck
go quest nodraw ny_cost.js ny_${r}ct2 place=tewkes only=across,road
go iphone draw ny_cost.js ny_${r}ci place=sandybay q=high only=step,over times=day,night
go iphone draw ny_cost.js ny_${r}cit place=tewkes q=high only=step,gard times=day,night
go quest nodraw ny_views.js ny_${r}v2 out=$r only=sb_face@gold+dusk+night
go quest nodraw ny_views.js ny_${r}v4 out=$r place=tewkes only=tw_face@gold+dusk+night
sleep 28
