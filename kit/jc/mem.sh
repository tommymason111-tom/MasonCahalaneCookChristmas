#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; tag=$1; W=${2:-t/joincheck}
for a in "quest sandybay roam again 10" "iphone sandybay roam again 10" "quest tewkes hangry again 10" "iphone tewkes fling again 10" "quest sandybay roam house 6" "pc tewkes roam house 6" "quest tewkes hangry house 6"; do set -- $a; TO=1500 DEV=$1 bash $S/crew.sh nodraw $S/$W t_jc_mem.js mem-$1-$2-$3-$4 $2 $3 $4 $5 > $S/jc/o/mem_${tag}_$1_$2_$3_$4.txt 2>&1 & done; wait
