import sys; from PIL import Image, ImageDraw
n,x0,y0,x1,y1,z,st,out=sys.argv[1],*map(int,sys.argv[2:8]),sys.argv[8]
im=Image.open(f'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/sky2/assets/photos/{n}.jpg').convert('RGB'); print(im.size)
im=im.crop((x0,y0,x1,y1)).resize(((x1-x0)*z,(y1-y0)*z),Image.LANCZOS); d=ImageDraw.Draw(im,'RGBA')
for x in range((x0//st+1)*st,x1,st): d.line([((x-x0)*z,0),((x-x0)*z,im.height)],fill=(0,255,255,90)); d.text(((x-x0)*z+2,1),str(x),fill=(255,255,0))
for y in range((y0//st+1)*st,y1,st): d.line([(0,(y-y0)*z),(im.width,(y-y0)*z)],fill=(0,255,255,90)); d.text((1,(y-y0)*z+1),str(y),fill=(255,255,0))
im.save(out,quality=92)
