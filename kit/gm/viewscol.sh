# views.sh <ids> <tag> [me]
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/gm; IDS=$1; T=$2; ME=${3:-jimmy}
for v in "side:-1.3,0.35" "back:0.35,1.3" "front:-0.35,-1.3"; do n=${v%%:*}; c=${v#*:}; rm -f C${n}_fw_*
  timeout 1200 env ROOT=$S/rel SHOTS=8 IDS=$IDS CAM=$c node gamew2.cjs "/index.html?go=1&me=$ME&place=sandybay&mode=roam" $S/gm/C${n}_ 600 600 feetviewscol.js 2>&1 | grep "FEET\|PAGEERR" | cut -c1-140; done
python3 - "$IDS" "$T" <<'PY'
import sys,glob,re
from PIL import Image, ImageDraw
ids=sys.argv[1].split(','); T=sys.argv[2]
for i in ids:
  rows=[]
  for n in ['side','back','front']:
    fs=sorted(glob.glob(f'C{n}_fw_{i}_*.png'),key=lambda f:int(re.findall(r'_(\d+)\.png',f)[0])); rows.append((n,fs))
  W=Image.new('RGB',(8*240,3*240),'white'); d=ImageDraw.Draw(W)
  for r,(n,fs) in enumerate(rows):
    for c,f in enumerate(fs): W.paste(Image.open(f).convert('RGB').crop((0,100,600,600)).resize((240,200)).crop((0,0,240,200)).resize((240,240)),(c*240,r*240))
    d.rectangle((0,r*240,120,r*240+16),fill=(0,0,0)); d.text((4,r*240+2),i+' '+n,fill=(255,255,255))
  W.save(f'{T}_{i}.png')
PY
