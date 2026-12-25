# grid.py out.jpg cols size img1 img2 ...  (paths; missing ones left black)
import sys
from PIL import Image
out, cols, sz = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sys.argv[4:]
rows = (len(fs) + cols - 1) // cols; W = Image.new('RGB', (cols * sz, rows * sz))
for i, f in enumerate(fs):
  try: W.paste(Image.open(f).convert('RGB').resize((sz, sz)), ((i % cols) * sz, (i // cols) * sz))
  except Exception as e: pass
W.save(out, quality=85); print(out)
