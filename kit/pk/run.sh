#!/bin/bash
# run.sh ROOT OUT [dev] : all 19 views on three far computers -> $S/pk/OUT/, logs $S/pk/OUT.{1,2,3}.log
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; R=$1; O=$2; D=${3:-quest}; i=0
for v in ${V:-road,along,kerb,drive,deck,boards sheds,back,wall,steps,next,pebble,over far,reception,club,prom,sky,car}; do i=$((i+1)); (TO=560 DEV=$D timeout 600 bash $S/far/far.sh draw $R pk_views.js $O.$i out=$O only=$v $X > $S/pk/$O.$i.log 2>&1 &); done
