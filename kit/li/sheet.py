# sheet.py out.jpg cols width a.jpg b.jpg ... : a contact sheet
import sys; from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); L = [Image.open(p).convert('RGB') for p in sys.argv[4:]]; L = [i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) for i in L]; h = max(i.height for i in L); R = -(-len(L) // cols); S = Image.new('RGB', (cols * w, R * h))
for k, i in enumerate(L): S.paste(i, (k % cols * w, k // cols * h)); ImageDraw.Draw(S).text((k % cols * w + 6, k // cols * h + 4), sys.argv[4 + k].split('/')[-1], fill=(255, 0, 255))
S.save(out, quality=88)
