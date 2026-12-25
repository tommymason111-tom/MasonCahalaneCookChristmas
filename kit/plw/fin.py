from PIL import Image, ImageDraw
import os
W='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/walkp/'
cols=[('x','v1','in'),('x','v1','10s'),('x','v2','in'),('x','v2','10s'),('y','v1','in'),('y','v1','10s')]
for q in 'st':
    w,h=300,650; m=Image.new('RGB',(6*(w+4),2*(h+4)))
    for j,k in enumerate('ba'):
        for i,(r,v,n) in enumerate(cols):
            f=f'{W}pl_{r}{k}_{q}_{v}_{n}.png'
            if not os.path.exists(f): print('missing',f[-24:]); continue
            im=Image.open(f).convert('RGB').resize((w,h)); ImageDraw.Draw(im).text((5,5),{'b':'before','a':'after'}[k]+(' menu ' if r=='x' else ' go ')+v+' '+n,fill=(255,0,255)); m.paste(im,(i*(w+4),j*(h+4)))
    m.save(W+f'../plw/fin_{q}.png')
