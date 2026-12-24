#!/bin/bash
# both.sh: pictures of all the remade things, both houses, one after the other
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
. $S/bl/env.sh
for h in ${H:-sandybay tewkes}; do TO=420 bash $S/thg/run.sh $S/spl t_look.js L $h ${W:-all} 0 90 ${RE:-.} 300 > $S/thg/L_$h.txt 2>&1; $S/bl/venv/bin/python $S/thg/sheet.py $h 0 >> $S/thg/L_$h.txt 2>&1; echo "done $h"; tail -3 $S/thg/L_$h.txt | cut -c1-300; done
