# best.py : every new trick at its best moment, whose it is written under it
from PIL import Image, ImageDraw, ImageFont
import glob
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/moves/'
def t(f,r,c,w=450,h=350): i=Image.open(S+f+'.jpg'); return i.crop((c*w,r*h,c*w+w,r*h+h)).convert('RGB').resize((600,467),Image.LANCZOS)
P=[('TOMMY: Dustin the robot vacuum',t('look_tommy_vac_jimmy',1,1,600,467)),('TOMMY: the sprout drone',t('all_s1',0,4)),('CHARLI: the runaway suitcase',t('all_s1',1,2)),('KAREN: duster and dust bunnies',t('all_s1',2,3)),
('PAUL: the 99p bargain bucket',t('all_s2',0,3)),('PAUL: the buffering remote',t('all_s2',1,1)),('LISA: the shopping trolley',t('all_s2',2,2)),('MICHAEL: special delivery',t('all_post',0,4)),
('SOPHIE: handbagged',t('all_s3',0,3)),('JIMMY: the boxing-glove combo (you as Jimmy)',t('all_y_jimmy',0,3)),('NAN: chocolate-tin bowling (you as Nan)',t('all_y_joan',0,2))]
F=ImageFont.truetype(sorted(glob.glob('/usr/share/fonts/**/*Bold.ttf',recursive=True))[0],22); W=Image.new('RGB',(2400,3*510),(24,28,36)); d=ImageDraw.Draw(W)
for i,(n,im) in enumerate(P): x,y=(i%4)*600,(i//4)*510; W.paste(im,(x,y)); d.text((x+300,y+488),n,font=F,fill=(255,240,200),anchor='mm')
W.save(S+'sheet.jpg',quality=86)
