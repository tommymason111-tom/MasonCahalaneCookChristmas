import json,sys,glob
from PIL import Image
for mf in sorted(glob.glob(sys.argv[1]+'/man_*.json')):
  for x in json.load(open(mf)):
    if x.get('hmask'):
      try: im=Image.open(sys.argv[1]+'/'+x['hmask']).convert('RGB').resize((320,180))
      except: continue
      n=sum(1 for p in im.get_flattened_data() if p[0]>230 and p[1]<30 and p[2]>230)
      if n: print(x['check'],x['file'][:-4],x['label'],n)
