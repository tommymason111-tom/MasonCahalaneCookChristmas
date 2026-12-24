# pk.sh ids… : pack, glb, folk.json, astc for people already painted in $DW
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/npcw/env.sh; cd $W; mkdir -p assets/folk/astc js/xmas/folk/shoulders
for i in "$@"; do $PY $T/civil.py pack $i $DW $DW/raw_$i | tail -2 | cut -c1-200; node --no-warnings $T/pack.mjs $DW/raw_$i $W/assets/folk/$i.glb | tail -2; done
$PY - "$@" <<'P'
import json,sys,os
W,DW=os.environ['W'],os.environ['DW']; p=W+'/assets/folk/folk.json'; d=json.load(open(p)) if os.path.exists(p) else {}
for i in sys.argv[1:]: d[i]=json.load(open(f'{DW}/raw_{i}/body.json'))
json.dump(d,open(p,'w'),separators=(',',':')); print('folk.json', os.path.getsize(p))
P
DIR=assets/folk BLOCK=6 NRM=1024 PICQ=82 PYTHON=$S/astc/v/bin/python MESHOPT=$MESHOPT nice -n 8 node --no-warnings tools/maketex.mjs "$@"; echo ASTCDONE
