# build.sh ids… : pack, folk.json, shoulders, astc for people already painted in $DW
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/peo/env.sh; cd $W
for i in "$@"; do $PY -I $T/pack.py $i $DW $DW/raw_$i | head -1; node --no-warnings $T/pack.mjs $DW/raw_$i $W/assets/dream/$i.glb | tail -2; done
$PY - "$@" <<'P'
import json,sys,os
W,DW=os.environ['W'],os.environ['DW']; p=W+'/assets/dream/folk.json'; raw=open(p).read(); d=json.loads(raw)
for i in sys.argv[1:]: d[i]=json.load(open(f'{DW}/raw_{i}/body.json'))
open(p,'w').write(json.dumps(d, separators=(',',':')) if '": ' not in raw else json.dumps(d)); print('folk.json', len(raw), os.path.getsize(p))
P
