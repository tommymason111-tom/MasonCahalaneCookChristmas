#!/bin/bash
# pp.sh <tag>: phone and computer, live and new in turns on the same computer. ld/pp_<tag>_<dev>_<order>.txt
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; T=$1; cd $S
for d in iphone pc; do for o in old new; do O=$S/ld/pp_${T}_${d}_$o.txt; rm -f $O; (THR=${THR:-1} TO=600 FIRST=1 DEV=$d setsid nohup bash $S/far/far.sh nodraw $S/ld/pair ../mt/t_ppair.js PP$T$d$o tommy:sandybay:hangry 4 $o > $O 2>&1; echo "exit $?" >> $O) & done; done; wait
