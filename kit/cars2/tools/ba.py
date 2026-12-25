# ba.py car before_dir after_dir : the before and after sheet, what the real one has written beside
import sys, json, textwrap; from PIL import Image, ImageDraw, ImageFont
S = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/cars2/'; car, b, a = sys.argv[1:4]; T = json.load(open(S + f'tools/ba_{car}.json')); W, H, TX = 720, 480, 400; F = lambda n, k='Regular': ImageFont.truetype(f'/usr/share/fonts/truetype/liberation/LiberationSans-{k}.ttf', n)
im = Image.new('RGB', (W * 2 + TX, 44 + H * len(T['rows'])), 'white'); d = ImageDraw.Draw(im); d.text((12, 9), 'BEFORE (2.98.2)', fill='#222', font=F(24, 'Bold')); d.text((W + 12, 9), 'AFTER', fill='#222', font=F(24, 'Bold')); d.text((2 * W + 12, 9), 'WHAT THE REAL ONE HAS', fill='#222', font=F(24, 'Bold'))
for i, (v, t) in enumerate(T['rows']):
    for k, q in enumerate((b, a)): p = Image.open(f'{S}pics/{q}/{car}_{v}.jpg').convert('RGB'); p.thumbnail((W, H), Image.LANCZOS); im.paste(p, (k * W, 44 + i * H))
    y = 44 + i * H + 14
    for s in t:
        for j, l in enumerate(textwrap.wrap(s, 38)): d.text((2 * W + (14 if j == 0 else 26), y), ('• ' if j == 0 else '') + l, fill='#222', font=F(19)); y += 25
        y += 5
im.save(S + f'{car}.jpg', quality=88); print(im.size)
