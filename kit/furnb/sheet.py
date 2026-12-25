# sheet.py out.jpg cols W a.jpg b.jpg ...   (each labelled)
import sys; from PIL import Image, ImageDraw
out, cols, W, *fs = sys.argv[1:]; cols, W = int(cols), int(W); ims = []
for f in fs:
    i = Image.open(f).convert('RGB'); i = i.resize((W, round(i.height * W / i.width)), Image.LANCZOS); ImageDraw.Draw(i).text((6, 4), '/'.join(f.split('/')[-2:]), fill=(255, 0, 255)); ims.append(i)
rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]; H = sum(max(i.height for i in r) for r in rows); o = Image.new('RGB', (W * cols, H)); y = 0
for r in rows:
    for x, i in enumerate(r): o.paste(i, (x * W, y))
    y += max(i.height for i in r)
o.save(out, quality=90)
