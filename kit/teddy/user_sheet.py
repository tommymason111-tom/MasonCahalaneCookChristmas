from PIL import Image, ImageDraw, ImageFont
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/teddy/'
P=[('p15/front','Hello'),('p14/sit','Sit'),('p14/paw','Paw'),('p14/five','High five'),('p14/roll','Tummy rub'),('p14/bow','Play?'),('p14/eat','Eating'),('p14/trot','Trotting'),('p14/lie','Lying down'),('p14/scratch','A scratch')]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26); w,h=440,400; W=Image.new('RGB',(w*2,h*5))
for i,(f,n) in enumerate(P):
    m=Image.open(S+'look/'+f+'.png').convert('RGB'); m=m.resize((w,h)) if m.size!=(w,h) else m; d=ImageDraw.Draw(m); d.rectangle((0,0,150,20),fill=m.getpixel((200,8))); b=d.textbbox((0,0),n,font=F); d.rounded_rectangle((12,h-48,36+b[2],h-10),10,fill=(20,24,30)); d.text((24,h-45),n,font=F,fill='white'); W.paste(m,((i%2)*w,(i//2)*h))
W.save(S+'teddy_now.jpg',quality=90); print(W.size)
