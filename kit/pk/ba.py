# ba.py OUT width before/ after/ view... : before on the left, after on the right
import sys; from PIL import Image, ImageDraw, ImageFont
o, w, a, b, *v = sys.argv[1:]; w = int(w); f = ImageFont.load_default(26); rows = []
for n in v:
    A, B = [Image.open(f'{d}/{n}.jpg').convert('RGB') for d in (a, b)]; h = round(A.height * w / A.width); r = Image.new('RGB', (w * 2 + 8, h + 8), 'white'); r.paste(A.resize((w, h), Image.LANCZOS), (0, 0)); r.paste(B.resize((w, h), Image.LANCZOS), (w + 8, 0)); d = ImageDraw.Draw(r)
    for x, t in ((8, 'before (2.96.2)'), (w + 16, 'after')): d.text((x, 6), t, font=f, fill='white', stroke_width=3, stroke_fill='black')
    rows.append(r)
s = Image.new('RGB', (w * 2 + 8, sum(r.height for r in rows)), 'white'); y = 0
for r in rows: s.paste(r, (0, y)); y += r.height
s.save(o, quality=88); print(s.size)
