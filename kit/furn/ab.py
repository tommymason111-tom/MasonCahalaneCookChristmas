# ab.py out.jpg before_folder after_folder name name ...   (rows of two)
import sys, os; from PIL import Image, ImageDraw
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out,a,b,*n=sys.argv[1:]; w,h=800,640; P=Image.new('RGB',(w*2+6,(h+6)*len(n)),'white')
if not all(os.path.exists(f"{S}/tspic/{f}/{k}.jpg") for f in (a,b) for k in n): sys.exit("not here yet")
for i,k in enumerate(n):
    for j,f in enumerate((a,b)):
        q=f'{S}/tspic/{f}/{k}.jpg'
        if os.path.exists(q): P.paste(Image.open(q).convert('RGB').resize((w,h)),(j*(w+6),i*(h+6)))
P.save(out,quality=88)
