from PIL import Image, ImageDraw, ImageFont
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/'; Q=S+'bmwk/shots/'
FN='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
W=1800; M=16; s=Image.new('RGB',(W,4600),'#14161b'); d=ImageDraw.Draw(s); y=M
def f(n): return ImageFont.truetype(FN,n)
d.text((M,y),"Paul's BMW 630d GT",font=f(46),fill='#fff'); y+=62; d.text((M,y),'Pictures from the test version, not a real headset or phone',font=f(22),fill='#aab2c0'); y+=42
def row(items,h):
    global y
    w=(W-M*(len(items)+1))//len(items)
    for k,(p,t) in enumerate(items):
        i=Image.open(p).convert('RGB'); r=max(w/i.width,h/i.height); i=i.resize((round(i.width*r),round(i.height*r)),Image.LANCZOS); a=(i.width-w)//2; b=(i.height-h)//2; i=i.crop((a,b,a+w,b+h)); x=M+k*(w+M); s.paste(i,(x,y)); tw=d.textlength(t,font=f(24)); d.rectangle((x,y,x+tw+20,y+36),fill='#14161b'); d.text((x+10,y+5),t,font=f(24),fill='#fff')
    y+=h+M
row([('/root/.claude/uploads/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/ad6ba9e1-image.jpg','Your photo'),(Q+'sandybay_photo.jpg','In the game, same angle')],650)
row([(Q+'sandybay_front.jpg','Front'),(Q+'sandybay_rear.jpg','Back')],600)
row([(Q+'sandybay_seat.jpg',"Driver's seat"),(Q+'sandybay_back.jpg','Ivory seats')],640)
row([(Q+'sandybay_street.jpg','Parked at Sandy Bay'),(Q+'tewkes_street.jpg','Parked at Tewkes Road')],470)
row([(S+'nav/p_iphone_sandybay_bmw.jpg','Phone'),(S+'whl/p_bmw_hands.jpg','Headset (test version)')],900)
s.crop((0,0,W,y)).save(S+'bmwk/pauls_bmw.jpg',quality=88); print(y)
