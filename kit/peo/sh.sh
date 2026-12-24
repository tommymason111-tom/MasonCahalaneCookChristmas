# sh.sh ids… : their shoulders again
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/peo/env.sh; cd $W
TO=300 DEV=pc bash $S/crew.sh nodraw $W t_pf_dump.js pf $DW/sh 2>&1 | grep -v "404\|at get" | cut -c1-300 | tail -6; ls -la --time-sort=yes $DW/sh 2>/dev/null | head -2
for i in "$@"; do nice -n 5 $PY -I $T/sh.py $DW/sh $i 2>&1 | tail -2 | cut -c1-200; done
python3 -c "
import json,os; f=os.environ['W']+'/assets/dream/folk.json'; J=json.load(open(f))
for i in J: J[i]['shoulders']='../dream/shoulders/'+i
json.dump(J,open(f,'w'),separators=(',',':'))"
