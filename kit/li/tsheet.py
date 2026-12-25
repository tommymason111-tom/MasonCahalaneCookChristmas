import sys; from PIL import Image, ImageDraw
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/li/'
lab,dev,place,out,*z=sys.argv[1:]; w,h=(352,247) if dev=='quest' else (231,329); N=6
W=Image.new('RGB',(N*w,len(z)*h)); d=ImageDraw.Draw(W)
for j,k in enumerate(z):
    for i in range(N):
        try: W.paste(Image.open(f'{S}tone/{lab}_{dev}_{place}_{k}_{i}.jpg').resize((w,h)),(i*w,j*h))
        except Exception as e: pass
    d.text((4,j*h+4),k,fill=(255,0,0))
W.save(S+out,quality=82)
