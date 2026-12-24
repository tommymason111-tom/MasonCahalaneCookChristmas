#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; tag=$1; W=t/joincheck
A=(mix:dig,mix:dig+digging+party,mix:dig+digging+beach,mix:dig+fight mix:stars,mix:stars+party,mix:stars+beach,mix:stars+fight,mid:stars,mid:dig+digging mix:dig+digging+sit+ask,mix:dig+drive+out,mix:sugar+dig+digging+big)
B=(mix:ride+out,mix:ride+moon+out+party,mix:party+ride+out,mix:stars+ride+out,mid:ride mix:stars+steal mix:dig+digging+steal mix:ride+out+steal)
for d in iphone pc quest; do for p in sandybay tewkes; do i=0; for a in "${A[@]}" $([ $p = sandybay ] && echo "${B[@]}"); do TO=1500 DEV=$d bash $S/crew.sh nodraw $S/$W t_jc_clash.js mc-$d-$p-$i $p $a > $S/jc/o/mix_${tag}_${d}_${p}_$i.txt 2>&1 & i=$((i+1)); done; done; done; wait
