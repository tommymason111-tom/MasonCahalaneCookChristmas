#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; R=$S/t/night; r=$1; go() { TO=600 DEV=$1 nohup bash $S/far/far.sh $2 $R $3 $4 "${@:5}" > $S/ny/$4.txt 2>&1 & }
go quest nodraw ny_run.js ny_${r}rq sandybay
go quest nodraw ny_run.js ny_${r}rqt tewkes
go iphone draw ny_run.js ny_${r}ri sandybay
go pc draw ny_run.js ny_${r}rp tewkes
go quest nodraw ny_views.js ny_${r}v1 out=$r only=sb_step@day+gold+sunset+dusk+night,road@day+night
go quest nodraw ny_views.js ny_${r}v2 out=$r only=sb_face@gold+dusk+night,sb_gard@day+night,over@day+night
go quest nodraw ny_views.js ny_${r}v3 out=$r place=tewkes only=tw_step@day+gold+sunset+dusk+night,tw_gard@day+night
go quest nodraw ny_views.js ny_${r}v4 out=$r place=tewkes only=tw_face@gold+dusk+night,tw_road@day+night
sleep 25
