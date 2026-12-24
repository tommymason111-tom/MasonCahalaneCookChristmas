#!/bin/bash
# all2.sh : -n first (quick look), then dump and shoulders, then each again with its shadows in the bake queue
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/dreamp/env.sh; L=$S/dreamp/all.log; echo "start $(date +%T)" > $L
bash $S/dreamp/two.sh f1 "potts rao mensah" -n & a=$!; bash $S/dreamp/two.sh f2 "small tan" -n & b=$!; wait $a $b; echo "made $(date +%T)" >> $L
cp $DW/{potts,mensah,rao,small,tan}.jpg $DW/jpg0/
(TO=400 DEV=quest bash $S/crew.sh nodraw $S/sw/d-people t_pf_dump.js pf $DW/sh 2>&1 | grep -v "404\|at get" | cut -c1-300 >> $L; echo "dumped $(date +%T)" >> $L
for i in potts mensah rao small tan; do nice -n 5 $PY -I $T/sh.py $DW/sh $i 2>&1 | tail -2 | cut -c1-200 >> $L; echo "sh $i $(date +%T)" >> $L; done
python3 -c "
import json; f='$S/sw/d-people/assets/dream/folk.json'; J=json.load(open(f))
for i in J: J[i]['shoulders']='../dream/shoulders/'+i
json.dump(J,open(f,'w'),separators=(',',':'))"; echo "shoulders $(date +%T)" >> $L)
