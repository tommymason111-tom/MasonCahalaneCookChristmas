# sheet.sh FOLDER OUT n1 n2 ...: a few of a folder's pictures on one sheet, two across
cd $(dirname $0)/pics/$1; shift; python3 - "$@" <<'P'
import sys; from PIL import Image
o,*n=sys.argv[1:]; W,H=900,600; I=Image.new('RGB',(W*2,H*((len(n)+1)//2)))
for i,k in enumerate(n): I.paste(Image.open(k+'.jpg').resize((W,H)),((i%2)*W,(i//2)*H))
I.save(o+'.jpg',quality=88)
P
