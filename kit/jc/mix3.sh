#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; tag=$1; W=t/joincheck
A=(mix:boxed+party,mix:party+boxed,mix:wrapping+party mix:boxed+selfie,mix:selfie+boxed,mix:selfie+wrapping mix:boxed+begin,mix:fight+boxed,mix:boxed+ask mix:boxed+beach,mix:wrapping+beach,mix:gleam+wood mix:boxed+drive+out,mix:gleam+party,mix:gleam+fight,mix:gleam+boxed mix:scan+party,mix:scan+boxed,mix:scan+beach,mix:scan+sit mid:boxed,mid:gleam+boxed+party,mid:scan+wrapping,mid:gleam+fight mix:boxed+carry,mix:gleam+big+bounce,mix:moon+gleam+boxed)
B=(mix:boxed+steal mix:gleam+steal mix:scan+steal mix:wrapping+ride+out)
for d in ${DEVS:-iphone pc quest}; do for p in sandybay tewkes; do i=0; for a in "${A[@]}" $([ $p = sandybay ] && echo "${B[@]}"); do TO=1500 DEV=$d bash $S/crew.sh nodraw $S/$W t_jc_clash.js md-$d-$p-$i $p $a > $S/jc/o/mix_${tag}_${d}_${p}_$i.txt 2>&1 & i=$((i+1)); done; done; done; wait
