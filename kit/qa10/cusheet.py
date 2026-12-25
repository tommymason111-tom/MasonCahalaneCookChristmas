import sys,glob
from PIL import Image
Q='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/'
out=sys.argv[1]; tags=sys.argv[2:]; S=260; names=['kneeL','kneeR','ankL','ankR','hipL','under']
rows=[(t,i) for t in tags for i in sorted(set(f.split('/')[-1].split('_')[0] for f in glob.glob(Q+'shots/'+t+'/*.png')))]
W=Image.new('RGB',(S*6,S*len(rows)))
for r,(t,i) in enumerate(rows):
  for c,n in enumerate(names):
    try: W.paste(Image.open(f'{Q}shots/{t}/{i}_{n}.png').resize((S,S)),(c*S,r*S))
    except: pass
W.save(Q+out,quality=85); print(Q+out)
