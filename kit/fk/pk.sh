S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/peo/env.sh; W=$S/t/folk; DW=$S/fk/w; T=$W/tools/dream/people; cd $W
for i in "$@"; do nice -n 8 $PY $T/dippers.py pack $i $DW $DW/raw_$i && nice -n 8 node --no-warnings $T/pack.mjs $DW/raw_$i $W/assets/folk/$i.glb && echo packed $i; done
python3 - $DW $W "$@" <<'P'
import json,sys
dw,w=sys.argv[1:3]; p=w+'/assets/folk/folk.json'; J=json.load(open(p))
for i in sys.argv[3:]: J[i]=json.load(open(f'{dw}/raw_{i}/body.json'))
json.dump(J,open(p,'w'),separators=(',',':'))
print(len(J), {k:len(json.dumps(v)) for k,v in J.items()})
P
DIR=assets/folk BLOCK=6 NRM=1024 PICQ=82 PYTHON=$S/astc/v/bin/python MESHOPT=$MESHOPT nice -n 8 node --no-warnings tools/maketex.mjs "$@"
ls -la assets/folk assets/folk/astc | grep -E "$(echo $@ | tr ' ' '|')"
echo finished
