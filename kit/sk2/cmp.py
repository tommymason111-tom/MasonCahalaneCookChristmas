import sys; from PIL import Image
P=__file__.rsplit('/',2)[0]+'/t/sky2/assets/photos/'
for w,ph in (('max',(40,20,620,780)),('grandad',(80,60,620,540))):
    p=Image.open(P+w+'.jpg').convert('RGB').crop(ph); a=Image.open(f'{w}_40.png'); a=a.crop((250,250,1350,1350)) if w=='max' else a.crop((0,120,1600,1480)); b=Image.open(f'{w}_22.png'); h=900
    L=[q.resize((int(q.width*h/q.height),h),Image.LANCZOS) for q in (p,a)]+[b]
    s=Image.new('RGB',(sum(i.width for i in L),h)); x=0
    for i in L: s.paste(i,(x,0)); x+=i.width
    s.save(f'cmp_{w}.jpg',quality=90); print(s.size)
