import sys,os
from PIL import Image
X=os.environ['MHX']; L=['clothes/male_casualsuit01/male_casualsuit01_diffuse.png','clothes/male_casualsuit01/male_casualsuit01_normal.png','clothes/male_casualsuit01/male_casualsuit01_ao.png','skins/textures/middleage_lightskinned_male_diffuse2.png','skins/textures/middleage_darkskinned_male_diffuse.png','skins/textures/young_lightskinned_female_diffuse2.png']
im=Image.new('RGB',(640*3,1280))
for i,p in enumerate(L): a=Image.open(X+'/'+p); print(p,a.size,a.mode); im.paste(a.convert('RGB').resize((640,640)),((i%3)*640,i//3*640))
im.save(os.environ['DW']+'/tx.jpg',quality=85)
