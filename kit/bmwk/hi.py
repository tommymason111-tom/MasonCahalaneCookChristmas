# the sharp pictures in the pack, decoded, beside what went in
import gzip, struct, json, sys, numpy as np, astc_encoder as A
from PIL import Image; Image.MAX_IMAGE_PIXELS = None
S = sys.argv[1]; d = gzip.open(S + '/t/bmw/assets/things/cars.hi.tex').read(); k = struct.unpack('<I', d[:4])[0]; L = json.loads(d[4:4 + k]); D = d[4 + k:]; at0 = 4 + k
for n in 'cn':
    b = L[n]['block']; ref = Image.open(f'{S}/bmwk/cars_{n}.png').convert('RGB')
    for w, h, at, ln in L[n]['levels']:
        cfg = A.ASTCConfig(A.ASTCProfile.LDR, b, b, 1, 60, A.ASTCConfigFlags.DECOMPRESS_ONLY) if hasattr(A.ASTCConfigFlags, 'DECOMPRESS_ONLY') else A.ASTCConfig(A.ASTCProfile.LDR, b, b); c = A.ASTCContext(cfg); im = A.ASTCImage(A.ASTCType.U8, w, h); c.decompress(D[at:at + ln], im, A.ASTCSwizzle.from_str('RGBA')); a = np.frombuffer(im.data, 'u1').reshape(h, w, 4)[..., :3].astype(int); r = np.asarray(ref.resize((w, h), Image.BOX)).astype(int)
        print(n, w, h, 'mean difference', [round(float(np.abs(a[..., i] - r[..., i]).mean()), 2) for i in range(3)])
