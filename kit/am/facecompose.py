import sys, os, json
from PIL import Image, ImageDraw
A=os.path.dirname(os.path.abspath(__file__)); act=sys.argv[1]; ids=sys.argv[2].split(','); every=int(sys.argv[3]) if len(sys.argv)>3 else 1
rows=[]
for i in ids:
  for tag in ['fbase','fnew']:
    d=f'{A}/{tag}/{act}'; fr=sorted(f for f in os.listdir(d) if f.startswith(i+'_'))[::every]
    st=json.load(open(f'{d}/{i}.json')); mj=max(s['jaw'] for s in st); ms=max(abs(s['sh']) for s in st)
    rows.append((f"{i} {'2.48.1' if tag=='fbase' else 'NEW'}", f"jaw max {mj:.2f}  shrug {ms:.3f} rad", [Image.open(f'{d}/{f}') for f in fr]))
W=130+max(len(r[2]) for r in rows)*220; H=len(rows)*300+24; im=Image.new('RGB',(W,H),(24,26,32)); g=ImageDraw.Draw(im)
g.text((6,4),f'{act}: 2.48.1 (before) / new, frames every {3*every} steps at 30 fps',fill='white')
for k,(a,b,fs) in enumerate(rows):
  y=24+k*300; g.text((6,y+8),a,fill='orange' if '2.48' in a else 'lightgreen'); [g.text((6,y+30+14*n),ln,fill='white') for n,ln in enumerate(b.split('  '))]
  for j,f in enumerate(fs): im.paste(f,(130+j*220,y))
im.save(f'{A}/face_{act}.png'); print(act, im.size)
