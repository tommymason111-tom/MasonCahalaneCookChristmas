import sys; from PIL import Image
i=sys.argv[1]; o=Image.new('RGB',(1880,900),'#888')
for k,x in (('f',0),('b',488)): o.paste(Image.open(f't_{i}_{k}.png').resize((488,900)),(x,0))
for k,x,y in (('c',976,0),('hb',1426,0),('hp',976,450)): o.paste(Image.open(f't_{i}_{k}.png').resize((450,450)),(x,y))
o.save(f'v_{i}.jpg',quality=92)
