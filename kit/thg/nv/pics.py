import re,base64,io
from PIL import Image
d='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/nv/'
rows=[]
for f in ('nv_pb','nv_pa','nv_pat'):
    t=open(d+f+'.txt').read(); rows.append([Image.open(io.BytesIO(base64.b64decode(x))) for x in re.findall(r'PIC data:image/jpeg;base64,([A-Za-z0-9+/=]+)',t)]); print(f,len(rows[-1]))
w,h=rows[1][0].size; k=360/w
W=Image.new('RGB',(5*365,int(h*k)*3+20))
for j,r in enumerate(rows):
    for i,im in enumerate(r): W.paste(im.resize((360,int(im.size[1]*360/im.size[0]))),(i*365,j*(int(h*k)+5)))
W.save(d+'pics.png'); print(W.size)
