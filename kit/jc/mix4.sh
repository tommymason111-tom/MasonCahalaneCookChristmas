#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; tag=$1; W=t/joincheck
A=(mix:tiny+walk,mix:tiny+beach,mix:tiny+wood,mix:tiny+party mix:tiny+fight,mix:tiny+boxed,mix:tiny+gleam+walk mix:tiny+sit+up,mix:sit+tiny+up,mix:tiny+jump,mix:carry+tiny,mix:hold+tiny mix:tiny+selfie,mix:tiny+telly,mix:tiny+slap,mix:beer+tiny mid:tiny,mid:tiny+gleam+party,mid:tiny+begin,mix:tiny+big+bounce mix:moon+tiny+jump,mix:big+tiny,mix:tiny+drive+out)
B=(mix:tiny+steal mix:tiny+ride+out mix:tiny+dig+digging)
for d in ${DEVS:-iphone pc quest}; do for p in sandybay tewkes; do i=0; for a in "${A[@]}" $([ $p = sandybay ] && echo "${B[@]}"); do TO=1500 DEV=$d bash $S/crew.sh nodraw $S/$W t_jc_clash.js mt-$d-$p-$i $p $a > $S/jc/o/mix_${tag}_${d}_${p}_$i.txt 2>&1 & i=$((i+1)); done; done; done; wait
