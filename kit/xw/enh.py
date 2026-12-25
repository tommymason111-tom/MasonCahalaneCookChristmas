from PIL import Image, ImageFilter; import numpy as np
O=[]
for n in ('lion','bloom','queen'):
    i=Image.open(f'wood_sandybay_{n}.jpg').convert('RGB'); a=np.asarray(i.filter(ImageFilter.GaussianBlur(1.2))).astype(float); b=np.asarray(i.filter(ImageFilter.GaussianBlur(40))).astype(float); c=np.clip((a-b)*4+128,0,255).astype('uint8')[:330]; O.append(c)
Image.fromarray(np.concatenate(O,0)).save('enh.jpg')
