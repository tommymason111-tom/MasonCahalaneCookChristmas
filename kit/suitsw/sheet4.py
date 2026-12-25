import sys; from PIL import Image, ImageDraw, ImageFont
ids = ['mighty', 'tinsel', 'snow', 'sunny']; names = ['SuperJim', 'SpiderJim', 'JimCrawler', 'Jimtry']; W = 520; rows = [('f', W, 960), ('b', W, 960), ('c', W, W), ('hb', W, 430), ('hp', W, 430)]; out = Image.new('RGB', (W * 4 + 30, sum(r[2] for r in rows) + 60 + 10 * len(rows)), '#efeae2'); d = ImageDraw.Draw(out)
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
except Exception: F = None
for i, (id, nm) in enumerate(zip(ids, names)):
    x = i * (W + 10); y = 60; d.text((x + W / 2, 30), nm, fill='#333', font=F, anchor='mm')
    for k, w, h in rows:
        im = Image.open(f't_{id}_{k}.png').convert('RGB'); r = max(w / im.size[0], h / im.size[1]); im = im.resize((round(im.size[0] * r), round(im.size[1] * r)), Image.LANCZOS); a, b = (im.size[0] - w) // 2, (im.size[1] - h) // 2; out.paste(im.crop((a, b, a + w, b + h)), (x, y)); y += h + 10
out.save(sys.argv[1], quality=90)
