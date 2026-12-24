from PIL import Image, ImageDraw, ImageFont; import numpy as np, os
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/gg/'; W,H,L=640,440,26
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
except OSError: F=ImageFont.load_default()
T=[]
def fit(c,bg=(160,178,200)):
    s=min(W/c.width,H/c.height); c=c.resize((int(c.width*s),int(c.height*s)),Image.LANCZOS); o=Image.new('RGB',(W,H),bg); o.paste(c,((W-c.width)//2,(H-c.height)//2)); return o
f=S+('close_e.jpg' if os.path.exists(S+'close_e.jpg') else 'close_d.jpg'); im=Image.open(f).convert('RGB'); rh=im.height//12
for i,n in ((0,'Pistol'),(2,'AK'),(4,'Shotgun'),(6,'Rocket launcher'),(8,'Minigun'),(10,'Ray gun')):
    c=im.crop((3,i*rh+4,760,i*rh+470)); a=np.asarray(c).astype(int); m=np.abs(a-a[5,5]).sum(2)>40; ys,xs=np.where(m); T.append((n+', close up',fit(c.crop((max(0,xs.min()-10),max(0,ys.min()-10),xs.max()+10,ys.max()+10)))))
def grid(p,cols,k,n):
    if not os.path.exists(p): return
    g=Image.open(p).convert('RGB'); w=g.width//cols; r=476; c=k%cols; y=(k//cols)*r; T.append((n,fit(g.crop((c*w+3,y+3,c*w+w-3,y+458)))))
for k,n in ((1,'Headset: B, the weapon wheel, a hand tilted to the AK'),(3,'Headset: the ring on the road'),(4,'Headset: the ring on the sky'),(6,'Headset: green on a police car'),(8,'Pistol going off'),(12,'AK going off'),(15,'Shotgun going off'),(18,'Rocket launcher going off'),(23,'Minigun just stopped: hot barrels'),(24,'Its empty cases on the road'),(26,'Ray gun going off')): grid(S+'vr_d.jpg',3,k,n)
grid(S+'vr_b.jpg',3,0,'Headset: the wheel at the wheel of a car (an earlier picture)')
for p,n in (('page_iphone_hot.jpg','Phone: SWAP held down'),('page_iphone_aim.jpg','Phone: aiming'),('page_pc_hot.jpg','Computer: Q held down'),('page_pc_aim.jpg','Computer: aiming')):
    if os.path.exists(S+p): T.append((n,fit(Image.open(S+p).convert('RGB'),(30,30,34))))
if os.path.exists(S+'holes_d.jpg'):
    g=Image.open(S+'holes_d.jpg').convert('RGB'); T.append(('Holes: on cars, the road and a home',fit(g,(255,255,255))))
C=3; R=(len(T)+C-1)//C; o=Image.new('RGB',(C*(W+8),R*(H+L+8)),'white'); d=ImageDraw.Draw(o)
for i,(n,c) in enumerate(T): x=(i%C)*(W+8)+4; y=(i//C)*(H+L+8)+4; o.paste(c,(x,y)); d.text((x+4,y+H+4),n,fill=(20,20,24),font=F)
o.save(S+'../t/guns_sheet.jpg',quality=88); print(o.size,len(T))
