# sheet.py out.jpg cols w h pic... : pictures side by side
import sys; from PIL import Image
o, c, w, h = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); P = sys.argv[5:]; r = -(-len(P) // c); im = Image.new('RGB', (c * w, r * h), 'white')
for i, p in enumerate(P):
    if p == '-': continue
    q = Image.open(p).convert('RGB'); q.thumbnail((w, h), Image.LANCZOS); im.paste(q, (i % c * w + (w - q.width) // 2, i // c * h + (h - q.height) // 2))
im.save(o, quality=90)
