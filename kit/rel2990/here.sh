#!/bin/bash
# here.sh : the final copy's start-ups, on this computer, one after another
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; export NODE_PATH=${NODE_PATH:-$(npm root -g)} WORK=$S/vrwork ROOT=$S/t/joina NOTRACK=1 NODRAW=1
for t in "quest sandybay roam" "pc sandybay roam" "quest tewkes hangry" "iphone sandybay roam" "pc tewkes hangry"; do set -- $t; DEV=$1 timeout 280 node run.cjs $S/thg/t_smoke.js H$1$2 $2 $3 > $S/rel2990/here/$1_$2.txt 2>&1; echo "exit $?" >> $S/rel2990/here/$1_$2.txt; done
