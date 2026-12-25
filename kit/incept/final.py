from PIL import Image, ImageDraw, ImageFont
P='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/incept/'; W,H=800,640
T=[('c5_a',"Tommy's headset, on the chair (Tewkes Road)",(130,0,762,506)),('sa_5',"One deep, Nan's 64: Nan and some of the family",None),('vh_2',"One deep: chocolate in hand, Nan's ready for it",None),('sa_6',"One deep: somebody thrown, before they pop into blocks",None),('sa_11',"Two deep: Nan's 8",None),('sa_13',"Three deep: Nan's 1, and the top",None)]
import sys,os
s=Image.new('RGB',(W*3,(H+44)*2),(18,18,24)); d=ImageDraw.Draw(s); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',24) if os.path.exists('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') else ImageFont.load_default()
for i,(n,t,c) in enumerate(T):
    m=Image.open(P+'keep/'+n+'.jpg').convert('RGB')
    if c: m=m.crop(c)
    a=W/H; w,h=m.size
    if w/h>a: nw=int(h*a); m=m.crop(((w-nw)//2,0,(w-nw)//2+nw,h))
    else: nh=int(w/a); m=m.crop((0,(h-nh)//2,w,(h-nh)//2+nh))
    x,y=(i%3)*W,(i//3)*(H+44); s.paste(m.resize((W,H),Image.LANCZOS),(x,y)); d.text((x+14,y+H+8),t,fill=(240,240,240),font=f)
s=s.resize((1800,int(s.height*1800/s.width)),Image.LANCZOS); s.save(P+'sheet.jpg',quality=88); print(s.size,os.path.getsize(P+'sheet.jpg'))
