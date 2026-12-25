#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; tag=$1; W=t/joincheck
A=(mix:club+darts+make,mid:club+darts+tv+make,mix:club+darts+beach mix:club+chair+drive+out,mid:club+chair+toss mix:club+chair+toss+sit+up,mid:club+chair,mix:club+tv+fight mix:club+chair+beach,mix:club+darts+beer+chair+toss mix:club+chair+steal mix:club+darts+steal mix:club+make+chair+toss,mix:club+tiny+darts)
for d in ${DEVS:-iphone pc quest}; do i=0; for a in "${A[@]}"; do TO=1500 DEV=$d bash $S/crew.sh nodraw $S/$W t_jc_clash.js mk-$d-$i sandybay $a > $S/jc/o/mix_${tag}_${d}_sandybay_$i.txt 2>&1 & i=$((i+1)); done; done; wait
