# The sky's picture in two sizes for the game: python skypack.py <folder with sky.png>  -> assets/light/tewkes_sky.webp (full size) and js/skysmall.js (a small one that's in the page from the start)
import sys, os, io, base64, hashlib; from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); a = Image.open(sys.argv[1] + '/sky.png').convert('RGB')
def webp(w, q): f = io.BytesIO(); (a if a.width == w else a.resize((w, w * 5 // 24), Image.LANCZOS)).save(f, 'WEBP', quality=q, method=6); return f.getvalue()
full, small = webp(a.width, 84), webp(1152, 80); open(R + '/assets/light/tewkes_sky.webp', 'wb').write(full)
open(R + '/js/skysmall.js', 'w').write("// (written by tools/light/skypack.py: the sky over Tewkes Road, small, and the fingerprint of the full-size one)\nexport const FULL = '" + hashlib.sha256(full).hexdigest()[:10] + "', SMALL = 'data:image/webp;base64," + base64.b64encode(small).decode() + "';\n"); print('full', len(full), 'small', len(small))
