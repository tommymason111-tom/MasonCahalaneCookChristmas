import sys; from PIL import Image, ImageDraw
out, cols, w, *fs = sys.argv[1:]; cols = int(cols); w = int(w); I = [Image.open(f).convert('RGB') for f in fs]; h = round(w * I[0].height / I[0].width); W = Image.new('RGB', (cols * w, ((len(I) + cols - 1) // cols) * h))
for i, (f, im) in enumerate(zip(fs, I)): im = im.resize((w, h), Image.LANCZOS); ImageDraw.Draw(im).text((6, 4), f.split('/')[-1], fill=(255, 255, 0)); W.paste(im, ((i % cols) * w, (i // cols) * h))
W.save(out, quality=90)
