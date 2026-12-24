#!/bin/bash
# go.sh id [args]: made, packed, its body put in folk.json
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/dreamp/env.sh; id=$1; shift
nice -n 8 $PY -I $T/make.py $id $DW 2048 "$@" 2>&1 | grep -v 'dots a mm' | tail -8 | cut -c1-900 && $PY -I $T/pack.py $id $DW $DW/raw_$id | cut -c1-200 && node --no-warnings $T/pack.mjs $DW/raw_$id $S/sw/d-people/assets/dream/$id.glb
python3 - $id $DW $S/sw/d-people/assets/dream/folk.json <<'P'
import sys,json,os; id,d,f=sys.argv[1:4]; J=json.load(open(f)) if os.path.exists(f) else {}; b=json.load(open(f'{d}/raw_{id}/body.json')); s=J.get(id,{}).get('shoulders'); b.pop('shoulders',None)
if s: b['shoulders']=s
J[id]=b; json.dump(J,open(f,'w'),separators=(',',':'))
P
