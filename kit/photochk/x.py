import sys,struct,io,zlib,gzip
from PIL import Image
out=[]
for f in sys.argv[2:]:
    b=open(f,'rb').read()
    for dec in (lambda q:q, gzip.decompress, zlib.decompress, lambda q:zlib.decompress(q,-15)):
        try:
            d=dec(b)
            if b'WEBP' in d: break
        except Exception: d=b
    i=0
    while True:
        i=d.find(b'RIFF',i)
        if i<0: break
        n=struct.unpack('<I',d[i+4:i+8])[0]+8
        if d[i+8:i+12]==b'WEBP':
            try: out.append(Image.open(io.BytesIO(d[i:i+n])).convert('RGBA'))
            except Exception as e: print('bad',e)
        i+=4
print(len(out),[o.size for o in out][:30])
W=8; T=150; S=Image.new('RGB',(W*T,((len(out)+W-1)//W)*T),(90,120,90))
for k,o in enumerate(out):
    o.thumbnail((T-4,T-4)); S.paste(o,((k%W)*T,(k//W)*T),o)
S.save(sys.argv[1],quality=85)
