import sys; from PIL import Image, ImageDraw, ImageFont
S=sys.argv[1]; P=S+'/peo/pics/'; H=dict(stand=760, back=760, walk=640, walk2=640, run=640, run2=640, face=350, hand=350, aim=700, far7=420, far14=420, far25=420)
def cut(f, views, v):
    y=0
    for q in views:
        if q==v: im=Image.open(P+f); return im.crop((0,y,1400,y+H[q]))
        y+=H[q]+4
    raise KeyError(v)
b1=('b0_quest.jpg',['stand','walk','walk2','face','hand']); b2=('b0_move.jpg',['run','run2','aim','far7','far14','far25','back']); b3=('pc0_p14.jpg',['stand','back','face','aim'])
a1=('f1.jpg',['stand','walk','walk2','face','hand','aim']); a2=('f2.jpg',['stand','run','run2','aim','face','back']); a3=('f3.jpg',['stand','back','face','aim'])
R=[('Headset: stood',b1,a1,'stand'),('Headset: faces',b1,a1,'face'),('Headset: hands',b1,a1,'hand'),('Headset: walking',b1,a1,'walk2'),('Headset: running',b2,a2,'run2'),('Headset: aiming',b2,a2,'aim'),('PC: stood',b3,a3,'stand'),('PC: from behind',b3,a3,'back'),('PC: faces',b3,a3,'face')]
W=950; rows=[]; fo=ImageFont.load_default(26)
for t,b,a,v in R:
    ims=[cut(*x,v) for x in (b,a)]; h=round(H[v]*W/1400); r=Image.new('RGB',(W*2+10,h+40),(20,20,24)); d=ImageDraw.Draw(r)
    for i,im in enumerate(ims): r.paste(im.resize((W,h),Image.LANCZOS),(i*(W+10),40)); d.text((i*(W+10)+10,5),('BEFORE   ' if i==0 else 'NOW   ')+t,fill=(255,230,150),font=fo)
    rows.append(r)
o=Image.new('RGB',(W*2+10,sum(r.height+8 for r in rows)),(20,20,24)); y=0
for r in rows: o.paste(r,(0,y)); y+=r.height+8
o.save(S+'/t/people_sheet.jpg',quality=88); print(o.size)
