import sys; from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); I = [(f, Image.open(f)) for f in sys.argv[4:]]; hs = [int(i.height * w / i.width) for _, i in I]; h = max(hs); rows = -(-len(I) // cols); s = Image.new('RGB', (w * cols, h * rows))
for n, (f, i) in enumerate(I):
    x, y = n % cols * w, n // cols * h; s.paste(i.resize((w, hs[n])), (x, y)); ImageDraw.Draw(s).text((x + 6, y + 6), f.split('/')[-1][:-4], fill=(255, 0, 0))
s.save(out, quality=82)
