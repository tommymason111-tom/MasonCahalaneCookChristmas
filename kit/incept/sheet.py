import sys
from PIL import Image
out, cols, *fs = sys.argv[1:]; cols = int(cols); ims = [Image.open(f) for f in fs]; w = max(i.width for i in ims); h = max(i.height for i in ims); s = Image.new('RGB', (w * cols, h * ((len(ims) + cols - 1) // cols)))
for i, m in enumerate(ims): s.paste(m, ((i % cols) * w, (i // cols) * h))
if s.width > 1920: s = s.resize((1920, int(s.height * 1920 / s.width)))
s.save(out, quality=86)
