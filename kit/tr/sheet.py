import sys; from PIL import Image
o, n, *f = sys.argv[1:]; n = int(n); I = [Image.open(x).convert('RGB') for x in f]; w = 640; I = [i.resize((w, round(i.height * w / i.width))) for i in I]; h = I[0].height; r = -(-len(I) // n); s = Image.new('RGB', (w * n, h * r))
for k, i in enumerate(I): s.paste(i, (k % n * w, k // n * h))
s.save(o, quality=90)
