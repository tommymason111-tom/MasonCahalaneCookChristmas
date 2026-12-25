# sheet.py out.jpg name...: the tiles side by side (colours above, bumps below), each twice across to see its repeat
import sys, os; from PIL import Image
W = os.environ.get('PARK_WORK') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'work'); ns = sys.argv[2:]; s = int(os.environ.get('Z', 300)); C = int(os.environ.get('COLS', 6)); rows = -(-len(ns) // C); o = Image.new('RGB', (C * s, rows * s * 2))
for i, n in enumerate(ns):
    for k, q in enumerate('cn'):
        p = f'{W}/{n}_{q}.png'
        if os.path.exists(p): o.paste(Image.open(p).convert('RGB').resize((s, s), Image.LANCZOS), (i % C * s, (i // C * 2 + k) * s))
o.save(sys.argv[1], quality=88)
