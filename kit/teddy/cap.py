import os
from PIL import Image,ImageDraw,ImageFont
d='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/teddy/'
L=[('lit','Point at Teddy: a ring and a line'),('watch1','He watches what you hold...'),('watch2','...wherever you move it'),('bark6','Waiting too long: he barks'),
('growl62','A playful growl and shake'),('bow60','Play bow'),('beg90','Sits up and begs'),('leg','Paws at your leg'),
('i_apple','Brings an apple back'),('l_soft','Drags a folded jacket'),('l_big','Drags a present by its edge'),('p_paul','Tugs Paul back by the ankle')]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22); w,h,b=570,480,40; im=Image.new('RGB',(4*w,3*(h+b)),(20,24,30)); D=ImageDraw.Draw(im)
for i,(f,t) in enumerate(L):
    x,y=i%4*w,i//4*(h+b); im.paste(Image.open(d+'look/vr_f_'+f+'.jpg').convert('RGB').resize((w,h)),(x,y)); D.text((x+10,y+h+7),t,fill=(255,255,255),font=F)
im.save(d+'teddy_sheet.jpg',quality=90)
