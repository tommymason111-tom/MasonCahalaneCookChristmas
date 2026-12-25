#!/bin/bash
# all.sh LABEL HOW LIST : mv_all.js, and one sheet of its pictures: moves/all_LABEL.jpg
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
TO=900 DEV=${DEV:-pc} bash $S/far/far.sh draw $S/t/moves mv_all.js $1 ${PLACE:-tewkes} $2 "$3" > $S/moves/all_$1.txt 2>&1
python3 - $1 $2 "$3" <<'P'
import sys, os
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; lab,how,lst=sys.argv[1:]; rows=[]
for it in [q for q in lst.split(';') if q]:
    k=it.split(':')[0]; r=[]
    for i in range(12):
        p=f'{S}/jc/pics/mva_{how}_{k}_{i}.jpg'
        if os.path.exists(p): r.append(Image.open(p).convert('RGB').resize((450,350))); os.remove(p)
    if r: rows.append(r)
if rows:
    n=max(map(len,rows)); W=Image.new('RGB',(450*n,350*len(rows)))
    for j,r in enumerate(rows):
        for i,m in enumerate(r): W.paste(m,(i*450,j*350))
    W.save(f'{S}/moves/all_{lab}.jpg',quality=86)
P
