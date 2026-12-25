#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; tag=$1; W=${2:-t/joincheck}
A=(sandybay:popups,chatfight,sitfight sandybay:fightsurprise,fightdrive,beerdrive sandybay:jumps,scooter,plug sandybay:bar sandybay:stealfight,npccops,over tewkes:popups,chatfight,fightsurprise tewkes:fightdrive,beerdrive,sitfight,jumps)
i=0; for d in ${DEVS:-iphone pc quest}; do i=0; for a in "${A[@]}"; do TO=1100 DEV=$d bash $S/crew.sh nodraw $S/$W t_jc_clash.js cl-$d-$i ${a%%:*} ${a#*:} > $S/jc/o/cl_${tag}_${d}_$i.txt 2>&1 & i=$((i+1)); done; done; wait
