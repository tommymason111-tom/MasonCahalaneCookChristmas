import gzip,json,struct,sys,numpy as np,texture2ddecoder as D
from PIL import Image
S=sys.argv[1]; rows=[]
for set_,k,x,y in [('foe','col',380,300),('foe','nrm',380,300),('army','col',500,700),('army_foot','col',300,300)]:
    b=gzip.open(set_+'.pics.tex').read(); n=struct.unpack('<I',b[:4])[0]; H=json.loads(b[4:4+n]); m=H['maps'][k]; w,h,o,l=m['levels'][0]
    a=np.frombuffer(D.decode_astc(b[4+n+o:4+n+o+l],w,h,m['block'],m['block']),np.uint8).reshape(h,w,4)[:,:,[2,1,0]]; p=np.asarray(Image.open(f'{set_}_{k}.webp').convert('RGB'))
    c=lambda q: Image.fromarray(q[y:y+160,x:x+240]).resize((720,480),Image.NEAREST); r=Image.new('RGB',(1450,480)); r.paste(c(p),(0,0)); r.paste(c(a),(730,0)); rows.append(r)
    assert len(m['levels'])==int(np.log2(w))+1, 'levels'; assert sum(q[3] for q in m['levels'])>0
o=Image.new('RGB',(1450,490*len(rows)));
for i,r in enumerate(rows): o.paste(r,(0,490*i))
o.resize((1015,343*len(rows))).save(S+'/frdy/cmp.jpg',quality=88)
