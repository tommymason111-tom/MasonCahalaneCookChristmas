#!/bin/bash
# bench.sh page.js prefix name1 name2 ... : the look files by themselves, then a sheet of the pictures
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; P=$1; X=$2; shift 2; ROOT=$S/t/swing NODE_PATH=$(npm root -g) timeout 500 node $S/sw_tmp/bench.cjs $P $S/jc/pics/$X; cd $S/jc/pics; python3 - $X "$@" <<'Q'
import sys
from PIL import Image
x,*L=sys.argv[1:]; ims=[Image.open(f'{x}{n}.jpg') for n in L]; h=760; ims=[i.resize((int(i.width*h/i.height),h)) for i in ims]; o=Image.new('RGB',(sum(i.width for i in ims),h)); a=0
for i in ims: o.paste(i,(a,0)); a+=i.width
o.save('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw_tmp/'+x+'sheet.jpg',quality=88); print('SHEET', o.size)
Q
