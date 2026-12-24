# joins pictures: out height cols files...
import sys; from PIL import Image
out, h, cols = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); L = [Image.open(f).convert('RGB') for f in sys.argv[4:]]; L = [i.resize((round(i.width * h / i.height), h), Image.LANCZOS) for i in L]
rows = [L[i:i + cols] for i in range(0, len(L), cols)]; W = max(sum(i.width + 6 for i in r) for r in rows); S = Image.new('RGB', (W, len(rows) * (h + 6)), (20, 20, 24)); y = 0
for r in rows:
    x = 0
    for i in r: S.paste(i, (x, y)); x += i.width + 6
    y += h + 6
S.save(out, quality=86); print(S.size)
