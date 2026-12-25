import sys; from PIL import Image, ImageDraw, ImageFont
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/pk/'; out,w,a,b,*V=sys.argv[1:]; w=int(w); T={}
im=[(v,Image.open(S+f'{a}/{v}.jpg'),Image.open(S+f'{b}/{v}.jpg')) for v in V]; h=int(w*700/1100); s=Image.new('RGB',(w*2+6,(h+6)*len(im)),'black'); d=ImageDraw.Draw(s); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18)
for i,(v,x,y) in enumerate(im):
    for j,q in enumerate((x,y)): s.paste(q.resize((w,h),Image.LANCZOS),(j*(w+6),i*(h+6))); t=v+(': live now' if j==0 else ': after'); L=d.textlength(t,font=f); d.rectangle((j*(w+6),i*(h+6),j*(w+6)+L+14,i*(h+6)+28),fill='black'); d.text((j*(w+6)+7,i*(h+6)+4),t,font=f,fill='white')
s.save(S+out,quality=90)
