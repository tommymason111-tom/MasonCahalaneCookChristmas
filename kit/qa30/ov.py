import sys
from PIL import Image
# ov.py out.png file1 [file2 ...] : overlay magenta of mask on jpg, tile 2 per row at 640x360
fs=sys.argv[2:]; W,H=640,360; im=Image.new('RGB',(W*2,H*((len(fs)+1)//2)))
for i,f in enumerate(fs):
  a=Image.open(f+'.jpg').convert('RGB'); 
  try:
    m=Image.open(f+'_h.png').convert('RGB'); px=m.load(); ap=a.load()
    for y in range(0,m.size[1]):
      for x in range(0,m.size[0]):
        r,g,b=px[x,y]
        if r>230 and g<30 and b>230: ap[x,y]=(255,0,255)
  except Exception as e: pass
  im.paste(a.resize((W,H)),((i%2)*W,(i//2)*H))
im.save(sys.argv[1])
