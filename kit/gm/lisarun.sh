S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/gm; T=$1
rm -f F8_fw_lisa* FC_fw_lisa*
timeout 900 env ROOT=$S/rel SHOTS=8 IDS=lisa node gamew2.cjs '/index.html?go=1&me=jimmy&place=sandybay&mode=roam' $S/gm/F8_ 600 600 feetwalk.js 2>&1 | grep "FEET\|PAGEERR" | cut -c1-200
timeout 900 env ROOT=$S/rel IDS=lisa node gamew2.cjs '/index.html?go=1&me=jimmy&place=sandybay&mode=roam' $S/gm/FC_ 600 600 feetcol8.js 2>&1 | grep -i "pageerr" | head -3
python3 -c "
from PIL import Image
import glob,re
fs=sorted(glob.glob('F8_fw_lisa_*.png'),key=lambda f:int(re.findall(r'_(\d+)\.png',f)[0]))+[f'FC_fw_lisa_{i}.png' for i in range(8)]
ims=[Image.open(f).convert('RGB').crop((0,150,600,450)).resize((480,240)) for f in fs]
o=Image.new('RGB',(480*4,240*4))
for i,im in enumerate(ims): o.paste(im,((i%4)*480,(i//4)*240))
o.save('lisa_$T.png')"
