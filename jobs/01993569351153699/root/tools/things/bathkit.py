# The bathroom and the kitchen sink: bottles, candles, the mug of tea, the chopping board and both kettles
import re
from base import *

# ------------------------------------------------------------------ what's shared
class Shot:
    """measurements read off the photo: a box in its picture (x0, y0, x1, y1) that's W x H cm in real life. rows: (y, left, right, depth in cm, how square)"""
    def __init__(s, box, W, H, z0=0): s.b = box; s.W = W; s.H = H; s.kx = W / (box[2] - box[0]) / 100; s.kz = H / (box[3] - box[1]) / 100; s.c = (box[0] + box[2]) / 2; s.z0 = z0 / 100
    def X(s, x): return (x - s.c) * s.kx
    def Z(s, y): return (s.b[3] - y) * s.kz + s.z0
    def rows(s, R): return [(s.X(l), s.X(r), d / 100, s.Z(y), e) for y, l, r, d, e in R]


def bottle(name, pieces, m, shot, seg=128, lo=28, k=6, klo=1, smooth=35):
    """an oval bottle, not the same all the way up: pieces = lists of rings (left, right, depth, z, squareness: 2 oval, 4 squarish), each piece smooth, a crease between them. m = [front, back].
    Its picture is laid flat on the front (and on the back), as the photo sees it. The light one is made in two halves, so the front gets its own patch of the picture"""
    X0, Z0 = -shot.W / 200, 0.0; W, H = shot.W / 100, shot.H / 100
    def rings(kk): return [q for p in pieces for q in (curve(p, kk) if kk > 1 and len(p) > 2 else [tuple(map(float, x)) for x in p])]
    def make(n, kk, nm, split):
        R = rings(kk); V, F, U, MI = [], [], [], []; h = n // 2
        for side in (0, 1) if split else (2,):
            rng = range(0, h + 1) if side == 0 else range(h, n + 1) if side == 1 else range(n); idx = {}
            for j, (l, r, d, z, e) in enumerate(R):
                for i in rng: t = i / n * TAU; c, s = math.cos(t), math.sin(t); idx[j, i] = len(V); V.append(((l + r) / 2 - (r - l) / 2 * math.copysign(abs(c) ** (2 / e), c), -d / 2 * math.copysign(abs(s) ** (2 / e), s) if abs(s) > 1e-9 else 0, z))
            if side == 2:
                for j in range(len(R)): idx[j, n] = idx[j, 0]
            cb = len(V); V.append(((R[0][0] + R[0][1]) / 2, 0, R[0][3])); ct = len(V); V.append(((R[-1][0] + R[-1][1]) / 2, 0, R[-1][3]))
            uv = lambda i: ((V[i][0] - X0) / W, V[i][2] / H)
            for i in (rng if side == 2 else list(rng)[:-1]):
                q = [(cb, idx[0, i + 1], idx[0, i])] + [(idx[j, i], idx[j, i + 1], idx[j + 1, i + 1], idx[j + 1, i]) for j in range(len(R) - 1)] + [(ct, idx[len(R) - 1, i], idx[len(R) - 1, i + 1])]
                for f in q: F.append(f); U += [uv(x) for x in f]; MI.append(0 if i < h else 1)
        o = mesh(nm, V, F, m, None, U); o.data.polygons.foreach_set('material_index', MI); shade(o, smooth); return o
    o = make(seg, k, name, False); LOW[o.name] = make(lo, klo, name + '_lo', True); return o


def turn2(name, hi, lo, m, seg=112, n=28):
    """lathe(), with a plainer outline of its own for the light one"""
    o = lathe(name, hi, m, seg, None); l = lathe(name + '_lo', lo, m, n, None); LOW.pop(l.name); LOW[o.name] = l; return o
def art(name, shot, body, px=1500, box=None):
    """a picture drawn in the photo's own measurements, over the bottle's box"""
    x0, y0, x1, y1 = box or shot.b; w = int(px * (x1 - x0) / (y1 - y0)); return svg('bk_' + name, w, px, f'<svg x="0" y="0" width="{w}" height="{px}" viewBox="{x0} {y0} {x1 - x0} {y1 - y0}" preserveAspectRatio="none">{body}</svg>')
def lin(i, x1, y1, x2, y2, *st): return f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">' + ''.join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a[0]}"' if a else '') + '/>' for o, c, *a in st) + '</linearGradient>'
def rad(i, *st, at='cx=".5" cy=".5" r=".5"'): return f'<radialGradient id="{i}" {at}>' + ''.join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a[0]}"' if a else '') + '/>' for o, c, *a in st) + '</radialGradient>'
def blur(i, d): return f'<filter id="{i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="{d}"/></filter>'
def tx(x, y, s, size, fill, font='Montserrat', w=600, at='middle', ls=0, extra=''): return f'<text x="{x}" y="{y}" font-family="{font}" font-weight="{w}" font-size="{size}" fill="{fill}" text-anchor="{at}" letter-spacing="{ls}" {extra}>{s.replace("&", "&amp;")}</text>'
def qr(x, y, s, ink='#222'):
    g = random.Random(int(x * 7 + y)); n = 9; k = s / (n + 2); o = f'<rect x="{x}" y="{y}" width="{s}" height="{s}" fill="#fff"/>'
    for a, b in ((0, 0), (6, 0), (0, 6)): o += f'<rect x="{x + k * (a + 1.4)}" y="{y + k * (b + 1.4)}" width="{k * 2.2}" height="{k * 2.2}" fill="none" stroke="{ink}" stroke-width="{k * 0.8}"/>'
    return o + ''.join(f'<rect x="{x + k * (i + 1)}" y="{y + k * (j + 1)}" width="{k * 1.05}" height="{k * 1.05}" fill="{ink}"/>' for i in range(n) for j in range(n) if g.random() < 0.5 and not (i < 4 and j < 4 or i > 4 and j < 4 or i < 4 and j > 4))
def smallprint(x, y, w, rows, lh, ink, op=0.55, bars=True):
    """the writing on the back: lines of it (too small to read), and a barcode"""
    g = random.Random(int(x + y)); o = f'<g fill="{ink}" opacity="{op}">'
    for i in range(rows):
        if i % 5 == 4: continue
        a = x
        while a < x + w * (0.98 if i % 5 != 3 else 0.6): d = g.uniform(0.05, 0.16) * w; d = min(d, x + w - a); o += f'<rect x="{a:.1f}" y="{y + i * lh:.1f}" width="{d:.1f}" height="{lh * 0.42:.2f}" rx="{lh * 0.15:.2f}"/>'; a += d + w * 0.022
    o += '</g>'
    if bars:
        bx, by, bw, bh = x + w * 0.24, y + rows * lh + lh, w * 0.52, w * 0.3; o += f'<rect x="{bx}" y="{by}" width="{bw}" height="{bh}" fill="#fff"/>'; a = bx + bw * 0.06
        while a < bx + bw * 0.92: d = g.choice((0.012, 0.02, 0.034)) * bw; o += f'<rect x="{a:.2f}" y="{by + bh * 0.08:.1f}" width="{d:.2f}" height="{bh * 0.8:.1f}" fill="#1a1a1a"/>'; a += d + g.choice((0.015, 0.025)) * bw
    return o
# the brands' lettering, drawn as outlines (each on a page 1000 wide)
LOGO = dict(dove='M170 400 39 401 32 399 30 396 59 333 112 198 129 169 145 148 160 134 184 117 211 108 219 109 218 114 189 146 162 195 109 334 85 382 86 387 133 388 191 382 231 371 254 359 286 331 304 304 320 264 328 220 327 193 321 168 304 134 277 106 261 95 238 84 219 78 185 73 164 74 135 78 116 84 94 95 78 107 64 124 60 123 61 114 68 102 79 90 95 78 117 67 135 62 178 58 212 62 252 73 286 89 317 112 343 139 360 166 371 199 374 234 370 268 359 303 343 330 320 354 287 375 257 387 208 398ZM465 400 439 399 418 393 402 381 390 365 384 346 382 318 384 300 395 267 406 246 423 224 458 195 482 184 507 178 536 178 557 184 569 191 581 202 593 230 595 251 594 273 582 312 565 342 537 371 500 392ZM853 400 832 401 812 398 791 387 778 375 768 355 763 330 762 312 767 283 778 256 790 237 806 218 826 201 846 189 878 179 899 177 919 179 941 191 948 199 952 208 953 225 942 248 925 265 898 281 853 298 812 307 806 313 806 338 813 361 823 376 841 387 858 387 876 381 894 370 920 345 926 345 926 350 920 361 899 381 880 393ZM623 400 618 399 616 393 620 315 619 264 615 227 602 186 610 184 632 195 643 206 654 226 660 261 659 348 661 351 673 342 693 321 725 272 743 229 746 185 748 182 753 183 765 200 767 221 760 248 743 281 715 320 681 358 647 387ZM816 295 844 287 868 276 897 252 909 233 912 219 910 203 903 193 891 188 875 191 858 201 840 219 823 247 813 274 809 292 811 295ZM462 389 484 382 506 365 526 338 543 302 553 264 554 226 547 204 540 196 530 190 509 191 497 195 480 208 456 234 445 253 434 279 425 323 425 345 428 364 434 376 440 383 449 388Z', bird='M564 480 504 480 448 475 417 469 338 446 273 421 188 380 71 311 62 303 60 298 65 295 73 295 150 309 240 318 336 320 361 320 434 310 479 295 483 292 484 287 477 281 434 287 385 285 335 279 290 268 246 252 210 235 185 219 181 213 188 209 226 208 280 201 357 174 429 141 520 88 570 70 618 68 653 75 682 95 691 105 701 128 704 157 693 196 681 217 680 222 683 225 702 217 767 152 791 135 818 124 849 119 877 124 901 135 929 154 930 160 928 166 892 185 875 204 849 243 795 339 759 385 731 411 708 429 658 457 612 472Z', olay='M170 294 143 293 121 288 99 279 74 263 58 246 44 225 35 204 29 176 29 153 33 126 45 95 60 74 79 56 102 41 122 33 150 28 179 28 205 32 225 40 252 56 270 74 287 100 296 126 300 148 299 177 292 205 279 232 263 253 244 269 219 283 198 290ZM755 292 727 290 719 285 712 278 630 101 624 93 621 96 574 203 577 205 649 207 659 213 664 222 660 224 564 225 534 285 522 292 511 291 551 199 632 27 637 31 757 288ZM847 292 840 292 838 288 837 207 735 36 734 32 762 32 780 43 861 179 865 181 870 177 947 46 959 36 975 34 975 39 874 207 873 269 871 278 864 287ZM474 291 353 292 348 289 349 37 351 32 363 32 372 35 379 40 383 50 383 270 388 273 500 274 499 278 492 286ZM175 277 198 271 218 260 243 232 256 206 261 189 263 149 261 128 255 110 246 92 232 72 218 60 202 51 180 44 158 44 140 47 120 54 106 64 89 82 78 100 68 128 64 150 64 176 68 196 76 219 83 233 100 253 121 268 140 275 157 278Z', fairy='M38 968 L138 968 L139 1012 L86 1010 L86 1072 L127 1072 L127 1113 L86 1113 L89 1224 L38 1224 L42 1190 L42 1000ZM172 968 L243 968 L246 1005 L275 1160 L289 1226 L234 1226 L236 1200 L230 1169 L188 1169 L183 1190 L181 1226 L132 1226 L144 1170 L168 1010ZM207 1050 L194 1142 L223 1142ZM301 968 L357 968 L354 995 L355 1195 L358 1226 L302 1226 L305 1195 L305 995ZM386 968 L468 968 L492 975 L508 992 L518 1018 L519 1040 L515 1068 L506 1092 L494 1104 L508 1116 L514 1135 L522 1190 L531 1226 L480 1226 L470 1195 L462 1132 L454 1123 L438 1123 L438 1190 L441 1226 L386 1226 L389 1190 L389 1000ZM437 1012 L452 1010 L463 1020 L466 1040 L461 1066 L450 1078 L438 1078ZM523 968 L580 968 L586 995 L605 1058 L608 1058 L630 990 L633 968 L676 968 L667 992 L630 1120 L629 1190 L632 1224 L575 1224 L578 1195 L577 1124 L533 995Z')
def logo(k, x, y, w, fill, h=None, extra=''):
    """lettering put with its top left at x, y, w wide (h: and that tall)"""
    P = np.array(re.findall(r'(-?\d+) (-?\d+)', LOGO[k]), float); lo, hi = P.min(0), P.max(0); s = w / (hi[0] - lo[0]); sy = h / (hi[1] - lo[1]) if h else s
    return f'<path transform="translate({x - lo[0] * s} {y - lo[1] * sy}) scale({s} {sy})" d="{LOGO[k]}" fill="{fill}" fill-rule="evenodd" {extra}/>'
def flip(S, body):
    """writing on the back (its picture is the front's, seen from behind)"""
    return f'<g transform="translate({S.b[0] + S.b[2]} 0) scale(-1 1)">{body}</g>'
GOLD = lin('gold', 0, 0, 1, 0, (0, '#c49a45'), (0.45, '#e9cf86'), (1, '#b98d38'))

def printed(name, pic, gloss=0.6, bump=None, depth=0.0005, texel=1.0, also=None, shine=None):
    """a bottle's plastic with a picture on it; bump: another picture, light where it stands up. shine: a third, light where it's shiny (black: matt, times gloss)"""
    def make(n):
        c, _ = n.img(pic); d = dict(col=c, gloss=gloss if not shine else n.mul(n.xyz(n.img(shine)[0])[0], gloss))
        if bump: d['bump'] = n.bump(n.xyz(n.img(bump)[0])[0], depth)
        if also: d.update(also(n, c, d))
        return d
    return mat(name, make=make, texel=texel)
def quick_art(*L):
    """(only to look at the drawings by themselves)"""
    for p in L: print('ART', p, flush=True)


# ------------------------------------------------------------------ the bottles
@thing('fairy', tex=384, tris=1500, ref='fairy', view=(8, 6))
def fairy():
    S = Shot((118, 66, 336, 603), 8.6, 22); sw = lin
    # the liquid: lime where the light comes through at the sides, deeper green down the middle and at the foot; clear plastic above it
    liquid = '<defs>' + lin('q', 0, 0, 0, 1, (0, '#1cc414'), (0.12, '#38cc0e'), (0.4, '#6cda04'), (0.75, '#66d606'), (0.93, '#22b612'), (1, '#0c9a10')) + lin('s', 0, 0, 1, 0, (0, '#c0ec1c', 0.95), (0.13, '#a2e60a', 0.75), (0.3, '#7ad810', 0), (0.72, '#7ad810', 0), (0.88, '#aeea12', 0.8), (1, '#c6ee24', 0.95)) + lin('top', 0, 0, 0, 1, (0, '#d9ddd0'), (0.6, '#e3e6da'), (1, '#d3dfc4')) + lin('cr', 0, 0, 0, 1, (0, '#c4ee4a'), (0.5, '#8fdc22'), (1, '#4fc01c')) + lin('dk', 0, 0, 0, 1, (0, '#0fae1c', 0.95), (1, '#2fbf1c', 0.05)) + lin('ft', 0, 0, 0, 1, (0, '#1d9c1a', 0), (0.5, '#12901a', 0.75), (1, '#0f8a1a', 0.9)) + blur('b1', 1.2) + blur('b2', 2.5) + blur('b4', 5) + '</defs>'
    liquid += '<rect x="110" y="60" width="240" height="560" fill="url(#q)"/><rect x="118" y="180" width="218" height="440" fill="url(#s)"/>'
    liquid += '<path d="M196 186 H256 L262 262 H186Z" fill="url(#dk)" filter="url(#b1)"/><rect x="110" y="520" width="240" height="100" fill="url(#ft)"/><ellipse cx="226" cy="584" rx="62" ry="10" fill="#0c7d18" opacity=".55" filter="url(#b2)"/>'
    top = '<rect x="110" y="60" width="240" height="122" fill="url(#top)"/><path d="M198 140 L190 182 H206 L210 140Z M244 140 L254 182 H268 L254 140Z" fill="#fbfcf6" opacity=".8" filter="url(#b1)"/><path d="M118 181 Q226 193 336 181 V188 Q226 200 118 188Z" fill="#c9eeb0" opacity=".9"/>' + ''.join(f'<circle cx="{random.Random(i).uniform(160, 292):.1f}" cy="{random.Random(i + 99).uniform(183, 192):.1f}" r="{random.Random(i + 7).uniform(0.7, 2):.1f}" fill="#f4fbe6" stroke="#8cc46a" stroke-width=".5"/>' for i in range(60)) + '<rect x="110" y="126" width="240" height="10" fill="#c9c6b6"/>'
    # the swoops moulded in it: crescents, thick in the middle, lit along the top and dark underneath
    SW = ['M138 268 C152 242 178 230 226 230 C194 238 168 250 146 286Z', 'M152 292 C176 254 238 238 302 222 C304 234 284 243 252 249 C212 257 182 270 152 292Z', 'M126 336 C133 290 164 264 208 254 C172 276 150 302 131 350Z', 'M119 380 C114 470 136 548 214 578 C166 574 126 536 119 466Z', 'M127 404 C122 470 142 530 206 566 C160 556 130 520 126 462Z', 'M282 566 C300 548 320 544 324 552 C326 562 304 574 284 574Z', 'M214 578 C250 584 290 578 312 562 C296 582 250 592 214 578Z']
    lines = ''.join(f'<path d="{d}" fill="#14860f" opacity=".6" filter="url(#b1)" transform="translate(1.5 4)"/><path d="{d}" fill="url(#cr)" stroke="#e6f9a4" stroke-width=".9"/>' for d in SW) + ''.join(f'<circle cx="{g.uniform(170, 300):.0f}" cy="{g.uniform(200, 305):.0f}" r="{g.uniform(0.5, 1.5):.1f}" fill="#c9f07a" stroke="#2d9a1c" stroke-width=".4" opacity=".8"/>' for g in [random.Random(5)] for _ in range(46))
    lab = 'M302 306 Q248 294 203 311 Q140 345 142 418 Q146 486 190 520 Q240 548 304 534 Q318 420 302 306Z'
    AP = [(154, 456, 11), (164, 480, 11), (189, 503, 12.5), (206, 520, 13), (225, 524, 12), (244, 526, 13.5), (270, 497, 12), (293, 500, 13), (279, 518, 15), (299, 474, 14), (305, 455, 10), (178, 492, 9)]
    apples = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r * 1.06}" ry="{r}" fill="url(#ap)"/><path d="M{x - 1} {y - r * .35} q1 -3 {r * .25} -5" stroke="#5a4a1c" stroke-width="1.4" fill="none"/><ellipse cx="{x}" cy="{y - r * .3}" rx="{r * .28}" ry="{r * .16}" fill="#6f9a2a"/>' for x, y, r in AP)
    leaves = ''.join(f'<path transform="translate({x} {y}) rotate({a})" d="M0 0 Q6 -6 14 0 Q6 6 0 0Z" fill="#3f9a32" stroke="#1f6e26" stroke-width=".6"/>' for x, y, a in ((170, 494, -20), (180, 486, 200), (196, 512, -50), (262, 508, 160), (285, 486, -60), (262, 520, 20), (214, 512, -20)))
    spark = lambda x, y, r: f'<path d="M{x} {y - r} Q{x + 1} {y - 1} {x + r} {y} Q{x + 1} {y + 1} {x} {y + r} Q{x - 1} {y + 1} {x - r} {y} Q{x - 1} {y - 1} {x} {y - r}Z" fill="#fff"/>'
    front = liquid + lines + top + '<defs>' + lin('lb', 0, 0, 1, 1, (0, '#1b7f2c'), (0.4, '#006a16'), (0.75, '#04803a'), (1, '#0aa35c')) + rad('ap', (0, '#f0f7c4'), (0.45, '#c6de7c'), (0.85, '#86b63c'), (1, '#4f8a28'), at='cx=".4" cy=".35" r=".7"') + lin('fr', 0, 0, 0, 1, (0, '#d81a10'), (0.5, '#ee3a14'), (1, '#c90b0b')) + f'<clipPath id="lc"><path d="{lab}"/></clipPath></defs><path d="{lab}" fill="url(#lb)"/><g clip-path="url(#lc)"><path d="M136 420 Q170 520 306 516 V560 H130Z" fill="#0b5a1c"/>{apples}{leaves}</g>'
    front += '<circle cx="228.5" cy="409.5" r="77" fill="#0b5f20" opacity=".5" filter="url(#b1)"/><circle cx="228.5" cy="409.5" r="75" fill="#fbfcf9"/>' + spark(153, 379, 14) + spark(303, 402, 13)
    front += '<g fill="#4c5a4e"><path d="M223.500 349 h10 v6 q-1 6 -5 8 q-4 -2 -5 -8Z"/><path d="M224 347 l-1 -5 l3 2 l2.500 -4 l2.500 4 l3 -2 l-1 5Z"/><path d="M221 362 q-6 -2 -4 -9 q-3 -3 1 -6 q3 -1 3 3 q2 6 0 12Z M236 362 q6 -2 4 -9 q3 -3 -1 -6 q-3 -1 -3 3 q-2 6 0 12Z"/><rect x="218" y="362.500" width="21" height="1.800"/></g>' + ''.join(f'<rect x="{228.5 - w / 2}" y="{y}" width="{w}" height="1.5" fill="#7d8a80"/>' for y, w in ((367, 70), (370.5, 62), (374, 72)))
    front += logo('fairy', 170.5, 387, 117, '#8d9a8c', 48, 'opacity=".55"') + logo('fairy', 169, 385.5, 117, '#fff', 48, 'stroke="#fff" stroke-width="14"') + logo('fairy', 169, 385.5, 117, 'url(#fr)', 48) + tx(228.5, 455, 'Clean & Fresh', 13.5, '#1c6130', 'Fredoka', 500) + tx(230, 500, 'apple orchard', 11.5, '#fff', 'Fredoka', 500)
    back = liquid + lines + top + '<rect x="160" y="318" width="136" height="206" rx="16" fill="#0a6d24"/><rect x="170" y="330" width="116" height="40" rx="8" fill="#fbfcf9"/>' + flip(S, logo('fairy', 188, 336, 78, '#d8150e', 28)) + smallprint(172, 382, 112, 15, 5.2, '#eaf6d6', 0.8)
    hump = '<defs>' + blur('b', 2.2) + '</defs><rect x="110" y="60" width="240" height="560" fill="#404040"/>' + ''.join(f'<path d="{d}" fill="#fff" stroke="#fff" stroke-width="2" filter="url(#b)"/>' for d in SW)
    h = art('fairy_h', S, hump, 900); F = printed('front', art('fairy_f', S, front, 1000), 0.9, h, 0.0022, 2.0); B = printed('back', art('fairy_b', S, back, 700), 0.9, h, 0.0022, texel=0.75)
    bottle('bottle', [S.rows([(603, 140, 312, 3.5, 2.5), (600, 134, 319, 3.9, 2.5), (594, 131, 322, 4.15, 2.5), (570, 127, 327, 4.4, 2.4), (501, 121, 332, 4.8, 2.3), (430, 118, 335, 5.0, 2.2), (360, 118.5, 334.5, 4.95, 2.2), (310, 122, 330, 4.75, 2.15), (270, 132, 320, 4.4, 2.1), (236, 144, 307, 3.95, 2.05), (204, 157, 294, 3.5, 2), (170, 172, 279, 3.05, 2), (146, 185, 266, 2.75, 2), (139, 193, 260, 2.6, 2)]),
        S.rows([(138, 198, 255, 2.25, 2), (129, 198, 255, 2.25, 2)]), S.rows([(128.5, 190, 263, 2.88, 2), (125, 190, 263, 2.88, 2)])], [F, B], S)
    # the red cap: ribbed at the bottom, the spout with its lip, and the flip tab behind it
    ribs = lambda n: dict(col='#df1512', gloss=0.6, bump=n.bump(n.wave(1 / 60, 'X', at=n.scale(n.uv(), (1, 0, 0))), 0.0006)); R = mat('ribs', make=ribs, texel=0.75); C = mat('cap', '#e01613', 0.65, texel=0.6); z = S.Z
    lathe('capb', [(0.0140, z(125)), (0.0144, z(124)), (0.0144, z(103)), (0.0140, z(98.5)), (0.0128, z(96)), (0.0100, z(94))], R, 120, 26)
    lathe('spout', [(0.0096, z(95)), (0.0085, z(90)), (0.0082, z(76)), (0.0094, z(74)), (0.0095, z(69)), (0.0090, z(67)), (0.0050, z(66)), (0, z(66.3))], C, 72, 18); [place(bpy.data.objects[q], (-0.0002, 0, 0)) for q in ('capb', 'spout')]
    box('tab', (0.0115, 0.010, 0.0088), C, (0.0098, 0.001, z(86)), (0, -8, 0), 0.0016, 4, 1)


@thing('radox', tex=384, tris=1300, ref='radox', view=(8, 6))
def radox():
    S = Shot((129, 13, 317, 431), 8.2, 19); g = random.Random(4)
    base = '<defs>' + lin('bl', 0, 0, 0, 1, (0, '#066fba'), (0.5, '#046bb8'), (0.85, '#0463ab'), (1, '#0872bc')) + lin('cp', 0, 0, 0, 1, (0, '#eef1f2'), (0.5, '#dde2e4'), (1, '#cfd8dc')) + lin('ed', 0, 0, 1, 0, (0, '#5ab4e6'), (0.07, '#2c97d6', 0.8), (0.14, '#0a74bf', 0), (0.86, '#0a74bf', 0), (0.93, '#2c97d6', 0.8), (1, '#5ab4e6')) + blur('b1', 1.1) + blur('b2', 2.5) + '</defs><rect x="120" y="0" width="210" height="450" fill="url(#bl)"/><rect x="129" y="84" width="188" height="360" fill="url(#ed)"/>'
    mould = '<path d="M152 90 C142 160 142 260 146 310 C150 370 160 410 170 424 M294 90 C304 160 304 260 300 310 C296 370 286 410 276 424" fill="none" stroke="{}" stroke-width="{}"/>'
    base += mould.format('#0a5c9c', 2.4) + mould.format('#6cc0ee', 1.4).replace('<path', '<path transform="translate(-1.8 0)"') + '<path d="M168 400 Q224 384 280 400" fill="none" stroke="#0a5c9c" stroke-width="1.4" opacity=".7"/>'
    cap = '<rect x="120" y="0" width="210" height="86" fill="url(#cp)"/><path d="M186 86 V40 Q224 30 262 40 V86" fill="#c3cdd2" opacity=".75" filter="url(#b1)"/><path d="M196 86 V52 H252 V86" fill="#e9edef" opacity=".9" filter="url(#b1)"/><path d="M129 33 Q223 40 317 33" fill="none" stroke="#a9b4b9" stroke-width="1.6"/><path d="M129 84.500 H317" stroke="#8fa3ae" stroke-width="2"/><path d="M196 34 Q224 46 252 34" fill="none" stroke="#aab5ba" stroke-width="1.6"/>'
    # sprigs of fennel, salt, a yellow flower and ice behind the roundel
    sprig = ''
    for i in range(46):
        a = math.radians(g.uniform(150, 385) if i % 4 else g.uniform(200, 260)); r0, r1 = 48, g.uniform(68, 92); a2 = a + g.uniform(-0.16, 0.16); x0, y0, x1, y1 = 223 + math.cos(a) * r0, 231 + math.sin(a) * r0, 223 + math.cos(a2) * r1 * 0.92, 231 + math.sin(a2) * r1 * 1.08; c = g.choice(('#2f8f36', '#4fae3c', '#79c44e', '#1f7a34')); sprig += f'<path d="M{x0:.1f} {y0:.1f} Q{(x0 + x1) / 2 + g.uniform(-5, 5):.1f} {(y0 + y1) / 2:.1f} {x1:.1f} {y1:.1f}" stroke="{c}" stroke-width="{g.uniform(1.8, 3.4):.1f}" fill="none" stroke-linecap="round"/>'
        for q in (0.55, 0.75, 0.92): px, py = x0 + (x1 - x0) * q, y0 + (y1 - y0) * q; sprig += ''.join(f'<path d="M{px:.1f} {py:.1f} l{math.cos(a2 + s) * 9:.1f} {math.sin(a2 + s) * 9:.1f}" stroke="{c}" stroke-width="1.3"/>' for s in (-0.6, 0.6))
    salt = ''
    for i in range(120): a = math.radians(g.uniform(165, 395)); r = g.uniform(58, 98); salt += f'<circle cx="{223 + math.cos(a) * r * 0.86:.1f}" cy="{231 + math.sin(a) * r * 1.02:.1f}" r="{g.choice((0.9, 1.2, 1.7, 2.6, 4)):.1f}" fill="#e9f4fb" opacity="{g.uniform(0.7, 1):.2f}"/>'
    ice = ''.join(f'<path transform="translate({x} {y}) rotate({r})" d="M-9 -6 L4 -9 L10 2 L-2 9Z" fill="{c}" stroke="#fff" stroke-width="1"/>' for x, y, r, c in ((240, 150, 10, '#bcdcf0'), (252, 158, 50, '#e4f1f9'), (246, 143, 80, '#8fc3e6'), (262, 148, 20, '#d5eaf6'), (234, 160, 33, '#d5eaf6'), (257, 167, 5, '#a9d2ec')))
    petals = ''.join(f'<path transform="translate(246 183) rotate({a})" d="M0 0 Q-5 -12 0 -22 Q5 -12 0 0Z" fill="{c}"/>' for a, c in zip(range(-80, 81, 13), ('#f7c918', '#ffdc3c', '#f2b70e') * 5))
    label = 'M157 226 C190 214 200 262 236 276 C256 284 270 290 281 300 C276 352 232 388 171 395 C160 340 156 282 157 226Z'
    front = base + cap + '<defs>' + lin('hl', 0, 0, 0.3, 1, (0, '#3a54ae'), (0.45, '#4d55b0'), (0.7, '#363f97'), (1, '#4a4fae')) + rad('rd', (0, '#04602f'), (0.8, '#03522a'), (1, '#024423')) + f'<path id="ua" d="M181.500 231 A42 42 0 0 1 265.500 231"/><path id="da" d="M173.500 231 A50 50 0 0 0 273.500 231"/><clipPath id="hc"><path d="{label}"/></clipPath></defs>' + sprig + petals + ice + salt + f'<path d="{label}" fill="url(#hl)"/><g clip-path="url(#hc)"><path d="M150 300 Q190 260 290 320 V340 Q200 290 150 330Z" fill="#7d8ed0" opacity=".55" filter="url(#b2)"/><path d="M150 350 Q200 330 290 370 V400 Q200 350 150 380Z" fill="#262c7c" opacity=".55" filter="url(#b2)"/><path d="M150 250 Q170 250 190 290 L150 296Z" fill="#6fa3dc" opacity=".5" filter="url(#b2)"/></g>'
    front += '<circle cx="223.500" cy="231" r="57" fill="url(#rd)"/><g fill="none" stroke="#3fae74" stroke-width="2.4"><path d="M213 202 h21 q-1 9 -10.500 9 t-10.500 -9Z M218 214 h11 M227 201 l7 -8"/></g><path d="M200 211 q5 -7 10 0 q-5 4 -10 0Z M237 211 l5 -6 l6 6Z" fill="#3fae74"/>' + '<g font-family="Montserrat" font-weight="700" font-size="11.500" fill="#cfe8d6" letter-spacing="3.4"><text><textPath href="#ua" startOffset="50%" text-anchor="middle">MINERAL</textPath></text><text><textPath href="#da" startOffset="50%" text-anchor="middle">THERAPY</textPath></text></g>'
    front += tx(223, 243.5, 'RADOX', 33, '#fff', 'Montserrat', 800, extra='textLength="104" lengthAdjust="spacingAndGlyphs"') + tx(223.5, 254.5, 'ESTD 1908', 7, '#4dbb80', 'Montserrat', 700, ls=1)
    front += tx(221, 301, 'FEEL', 14.5, '#fff', 'Rubik', 700, ls=0.8) + tx(221, 316, 'AWAKE', 16.5, '#fff', 'Rubik', 700, ls=0.8) + '<rect x="186" y="319.500" width="70" height="17.500" rx="4" fill="#8e9ad8"/>' + tx(221, 326.8, 'ENRICHED WITH', 6.6, '#fff', 'Rubik', 700) + tx(221, 334.4, 'MINERALS & HERBS', 6.6, '#fff', 'Rubik', 700) + tx(221, 346, 'sea minerals & fennel', 7.6, '#fff', 'Fredoka', 500) + '<rect x="193" y="349" width="17" height="8" rx="2" fill="#15182c"/>' + tx(201.5, 355.4, '2IN1', 6.4, '#fff', 'Rubik', 700) + tx(230, 355.4, 'SHOWER GEL', 6.4, '#fff', 'Rubik', 600) + tx(221, 363.4, '& SHAMPOO', 6.4, '#fff', 'Rubik', 600) + tx(213, 375, '225ml', 11, '#fff', 'Rubik', 500) + qr(175, 373, 15)
    front += '<path d="M232 120 H279 L283 137 H234 Q230 137 230 133 V124 Q230 120 234 120Z" fill="#fbfcfd"/>' + tx(255, 127.6, 'mood boosting', 6.7, '#24519c', 'Fredoka', 600) + tx(255, 134.6, 'fragrance', 6.7, '#24519c', 'Fredoka', 600)
    back = base + cap + '<path d="M160 140 H286 V360 Q224 386 160 360Z" fill="#3c49a2"/><circle cx="223" cy="172" r="26" fill="#03522a"/>' + flip(S, tx(223, 176, 'RADOX', 12, '#fff', 'Montserrat', 800)) + smallprint(172, 208, 102, 20, 5, '#fff', 0.85)
    hump = '<defs>' + blur('b', 1.4) + '</defs><rect x="120" y="0" width="210" height="450" fill="#909090"/>' + mould.format('#000', 4).replace('<path', '<path filter="url(#b)"') + '<path d="M129 84.500 H317 M129 33 Q223 40 317 33" stroke="#000" stroke-width="3" fill="none"/><path d="M196 34 Q224 48 252 34 V33 H196Z" fill="#000" filter="url(#b)"/>'
    h = art('radox_h', S, hump, 900); F = printed('front', art('radox_f', S, front, 1000), 0.85, h, 0.0012, 2.0); B = printed('back', art('radox_b', S, back, 700), 0.85, h, 0.0012, texel=1.15)
    bottle('bottle', [S.rows([(431, 168, 278, 3.1, 3), (429, 162, 284, 3.5, 3), (423, 159, 288, 3.75, 2.9), (397, 152, 294, 4.0, 2.8), (349, 142, 304, 4.3, 2.6), (301, 135.5, 310, 4.45, 2.5), (241, 132.5, 313, 4.5, 2.5), (189, 133.5, 312.5, 4.5, 2.5), (141, 135.5, 310.5, 4.4, 2.6), (90, 139, 307, 4.25, 2.8), (86, 140.5, 305.5, 4.2, 2.8)]), S.rows([(85, 142.5, 303.5, 4.1, 2.8), (61, 145, 301, 4.0, 2.9), (45, 147, 299, 3.9, 3), (33, 150, 296, 3.8, 3), (24, 156, 290, 3.5, 3), (16, 172, 274, 2.7, 2.8), (13, 192, 254, 1.7, 2.5)])], [F, B], S)


@thing('olay', tex=256, tris=1200, ref='olay', view=(8, 6))
def olay():
    S = Shot((0, 1, 498, 987), 6.5, 13); W = '#f1f1f2'; k = '#17171b'
    front = f'<rect width="500" height="1000" fill="{W}"/>' + logo('olay', 108, 419, 285, k, 79) + tx(249, 543, 'COMPLETE', 37, k, 'Montserrat', 800, extra='textLength="196" lengthAdjust="spacingAndGlyphs"') + tx(249, 666, 'MOISTURISE & GLOW', 25, k, 'Montserrat', 800, extra='textLength="248" lengthAdjust="spacingAndGlyphs"') + tx(249, 694, 'LIGHTWEIGHT FACE &', 21, '#333338', 'Montserrat', 500, ls=0.5) + tx(249, 716, 'NECK LOTION', 21, '#333338', 'Montserrat', 500, ls=0.5) + tx(249, 743, 'SENSITIVE', 20, '#333338', 'Montserrat', 500, ls=0.5) + tx(268, 770, 'SPF15', 20, '#333338', 'Montserrat', 500, ls=0.5) + '<g fill="none" stroke="#333338" stroke-width="2.4"><circle cx="215" cy="762" r="6.500"/>' + ''.join(f'<path d="M{215 + math.cos(a) * 9.5:.1f} {762 + math.sin(a) * 9.5:.1f} L{215 + math.cos(a) * 14:.1f} {762 + math.sin(a) * 14:.1f}"/>' for a in [i * TAU / 8 for i in range(8)]) + '</g>'
    F = printed('front', art('olay_f', S, front, 1000), 0.6, texel=3.0); B = printed('back', art('olay_b', S, f'<rect width="500" height="1000" fill="{W}"/>' + smallprint(130, 420, 240, 22, 13, '#3a3a40', 0.75), 700), 0.6, texel=0.75)
    bottle('bottle', [S.rows([(987, 108, 392, 2.55, 2.6), (984, 98, 402, 2.7, 2.6), (972, 86, 413, 2.85, 2.6), (913, 68, 430, 3.1, 2.55), (800, 47, 451, 3.45, 2.5), (685, 28, 471, 3.75, 2.45), (571, 10, 488, 3.95, 2.4), (480, 1.5, 497, 4.0, 2.35), (430, 0.5, 498, 4.0, 2.3), (395, 1, 497, 3.98, 2.3), (368, 8, 490, 3.9, 2.25), (343, 25, 474, 3.75, 2.2), (318, 52, 447, 3.6, 2.15), (298, 82, 417, 3.45, 2.1), (282, 112, 387, 3.3, 2.05), (270, 146, 353, 2.9, 2), (266, 158, 341, 2.4, 2)]), S.rows([(265, 160, 339, 2.33, 2), (257, 160, 339, 2.33, 2)])], [F, B], S, klo=1, lo=28)
    # the cap: a step near its foot, a rounded top with a little dome in it
    r = lambda x: x * S.kx; z = S.Z; C = mat('cap', '#eeeef0', 0.6, texel=0.5)
    turn2('cap', [(r(112), z(262)), (r(120), z(261)), (r(122), z(257)), (r(121.5), z(231)), (r(120), z(229)), (r(119.5), z(226)), (r(117), z(120)), (r(114.5), z(46)), (r(113), z(37)), (r(107), z(30)), (r(94), z(25)), (r(64), z(20)), (r(59), z(15)), (r(50), z(8)), (r(30), z(2.5)), (0, z(1))], [(r(112), z(262)), (r(122), z(259)), (r(121), z(229)), (r(117), z(120)), (r(114), z(41)), (r(107), z(30)), (r(64), z(20)), (r(50), z(8)), (0, z(1))], C, 96, 24)


@thing('shampoo', tex=384, tris=1700, ref='shampoo', view=(8, 6))
def shampoo():
    S = Shot((160, 17, 394, 531), 9.3, 22); W = '#f0f0f3'; N = '#1d2253'
    front = f'<defs>{GOLD}</defs><rect x="150" y="0" width="260" height="560" fill="{W}"/>' + logo('dove', 234.5, 188.5, 87, N) + tx(278, 235.5, 'HAIR THERAPY', 9.6, '#b39a5a', 'Montserrat', 600, ls=1) + logo('bird', 264, 239.5, 27, 'url(#gold)') + swoosh('#5a45a6', '#9d8fd6', '#cfc6ee')
    front += tx(239, 383, 'Daily', 13, '#5b479f', 'Montserrat', 500, 'start') + tx(239, 395.5, 'Shine', 13, '#5b479f', 'Montserrat', 500, 'start') + '<path d="M313 401.500 H236 V445 H320" fill="none" stroke="url(#ln)" stroke-width="1.3"/>' + '<defs>' + '<linearGradient id="ln" gradientUnits="userSpaceOnUse" x1="236" y1="0" x2="322" y2="0"><stop offset="0" stop-color="#6a58ac"/><stop offset="1" stop-color="#6a58ac" stop-opacity=".1"/></linearGradient></defs>' + tx(239, 414, 'SHAMPOO', 9, '#9a93b8', 'Montserrat', 500, 'start') + tx(239, 422.5, 'with NUTRITIVE SERUM', 5.6, '#6a58ac', 'Montserrat', 600, 'start') + '<path d="M239 425.800 H314" stroke="#8d7fc4" stroke-width="1"/>' + tx(239, 434, 'Protects normal hair from', 5, '#9a97a8', 'Montserrat', 500, 'start') + tx(239, 440.500, 'daily wear & tear', 5, '#9a97a8', 'Montserrat', 500, 'start') + tx(239, 466.500, '650 ml', 9.5, '#a3a3ad', 'Montserrat', 400, 'start')
    F = printed('front', art('shampoo_f', S, front, 1000), 0.6, texel=2.0); B = printed('back', art('shampoo_b', S, f'<rect x="150" y="0" width="260" height="560" fill="{W}"/>' + flip(S, logo('dove', 250, 168, 54, N)) + smallprint(212, 206, 130, 32, 5.6, '#5b479f', 0.7), 700), 0.6, texel=1.15)
    bottle('bottle', [S.rows([(531, 180, 374, 4.3, 3), (529, 168, 386, 4.8, 3), (524, 162, 392, 5.05, 3), (510, 160.5, 393.5, 5.15, 2.9), (455, 162.5, 391.5, 5.15, 2.8), (375, 167, 387, 5.1, 2.7), (275, 173.5, 380, 5.0, 2.6), (215, 178, 376, 4.9, 2.6), (165, 183, 371, 4.8, 2.5), (150, 184.5, 369.5, 4.75, 2.5), (142, 186.5, 367.5, 4.65, 2.5)]), S.rows([(141, 187.5, 366.5, 4.6, 2.5), (134, 191, 363, 4.4, 2.4), (127, 202, 352, 4.0, 2.2), (121, 220, 334, 3.6, 2)])], [F, B], S)
    r = lambda x: x * S.kx; z = S.Z; C = mat('pump', '#eeeef1', 0.6, texel=0.5); cx = S.X(276.5)
    lathe('collar', [(r(36), z(122)), (r(36), z(114.5)), (r(39.5), z(114)), (r(40), z(112)), (r(39.5), z(78)), (r(38), z(75)), (r(35.8), z(74))], C, 96, 24); lathe('ring', [(r(35.5), z(74.5)), (r(36), z(73)), (r(36), z(55)), (r(35), z(53)), (r(19), z(52.6)), (r(19), z(48))], C, 72, 20)
    lathe('head', [(r(19), z(50.5)), (r(34), z(50.3)), (r(36), z(48.5)), (r(36), z(30)), (r(34.5), z(23.5)), (r(30), z(19)), (r(21), z(17.2)), (0, z(17))], C, 72, 22)
    for o in ('collar', 'ring', 'head'): place(bpy.data.objects[o], (cx, 0, 0))
    # the spout, bending down at its end, a hole in the tip
    P = [(258, 30), (236, 29), (216, 27.5), (199, 29), (188, 33.5), (182, 39)]; tube('spout', [(S.X(x), 0, z(y)) for x, y in P], [r(9.5), r(8), r(7), r(6.4), r(6), r(5.6)], C, 24, 8, 8, 1)


def swoosh(dark, mid, pale, T='', grey='#b3b9c4'):
    """the ribbon of hair on Dove's bottles: two locks crossing, thin gold ones, two slivers of silver"""
    return f'<g transform="{T}"><defs>' + '<linearGradient id="r1" gradientUnits="userSpaceOnUse" x1="318" y1="262" x2="262" y2="340">' + f'<stop offset="0" stop-color="{pale}" stop-opacity=".15"/><stop offset=".45" stop-color="{mid}" stop-opacity=".85"/><stop offset="1" stop-color="{pale}" stop-opacity=".9"/></linearGradient><linearGradient id="r2" gradientUnits="userSpaceOnUse" x1="272" y1="256" x2="312" y2="370"><stop offset="0" stop-color="{pale}" stop-opacity=".3"/><stop offset=".2" stop-color="{mid}"/><stop offset=".45" stop-color="{dark}"/><stop offset=".7" stop-color="{mid}" stop-opacity=".8"/><stop offset="1" stop-color="{pale}" stop-opacity=".2"/></linearGradient><linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b08a3c"/><stop offset="1" stop-color="#dcc382"/></linearGradient></defs>' + '''
<path d="M322 262 C306 272 282 282 270 304 C256 326 262 348 288 366 C274 344 276 322 290 304 C300 292 314 284 322 262Z" fill="url(#r1)"/><path d="M290 254 C270 264 261 276 262 294 C264 318 292 334 306 352 C318 368 322 384 318 402 C314 376 296 362 280 348 C258 328 252 300 262 278 C268 266 278 258 290 254Z" fill="url(#r2)"/><path d="M262 292 C268 312 286 322 298 340 C286 336 268 326 262 310Z" fill="''' + dark + '''" opacity=".75"/>
<path d="M324.500 243 C327 258 312 272 296 284 C284 293 276 302 272 312" fill="none" stroke="url(#gl)" stroke-width="1.7" stroke-linecap="round"/><path d="M256 325 C260 350 284 362 302 376 C312 384 317 394 317 408" fill="none" stroke="url(#gl)" stroke-width="1.7" stroke-linecap="round"/>''' + f'<path d="M297 351 L304 357 L303.500 370 L294.500 363Z M307 366 L319 380 L321.500 401 L309.500 385Z" fill="{grey}"/></g>'


@thing('conditioner', tex=384, tris=1200, ref='conditioner', view=(8, 6))
def conditioner():
    S = Shot((72, 5, 152, 220), 6.9, 20); W = '#f1f1f3'; N = '#1d2253'; T = '#17938d'
    seam = 'M72 199 Q88 198.500 98 195.500 Q112 191.500 126 195.500 Q136 198.500 152 199'
    base = f'<defs>{GOLD}' + lin('tb', 0, 0, 0, 1, (0, '#0c8f86'), (1, '#037a72')) + blur('b', 0.8) + f'</defs><rect x="60" y="0" width="100" height="230" fill="{W}"/><path d="{seam} V230 H72Z" fill="#e6e8e6"/><path d="{seam}" fill="none" stroke="#b9bdb9" stroke-width=".8"/><path d="M96 220 Q98 210.500 112 210 Q128 210.500 131 220 V226 H96Z" fill="url(#tb)"/>'
    front = base + logo('dove', 93, 47.5, 39, N) + logo('bird', 107, 64, 10.500, 'url(#gold)') + tx(112.500, 73.500, 'NUTRITIVE', 4.4, '#a98f4e', 'Montserrat', 600, ls=0.7) + tx(112.500, 77.800, 'SOLUTIONS', 4.4, '#a98f4e', 'Montserrat', 600, ls=0.7) + swoosh('#0f9a96', '#5cc7c2', '#c4ebe8', 'translate(-11.500 -29) scale(.44)')
    front += tx(92.500, 145, 'Daily', 6, T, 'Montserrat', 600, 'start') + tx(92.500, 150.800, 'Moisture', 6, T, 'Montserrat', 600, 'start') + '<path d="M132 153.500 H91.500 V174.500 H130" fill="none" stroke="#17938d" stroke-width=".6"/>' + tx(92.800, 159.600, 'CONDITIONER', 4.9, T, 'Montserrat', 600, 'start') + '<rect x="91.500" y="161" width="40.500" height="6" fill="#c2a55e"/>' + tx(93, 165.500, 'for normal, dry hair', 3.7, '#fff', 'Montserrat', 600, 'start') + ''.join(f'<rect x="93" y="{y}" width="{w}" height=".9" fill="#7fb9b5"/>' for y, w in ((169, 36), (171.500, 32)))
    F = printed('front', art('cond_f', S, front, 1000), 0.6, S and art('cond_h', S, f'<defs>{blur("b", 0.5)}</defs><rect x="60" y="0" width="100" height="230" fill="#fff"/><path d="{seam}" fill="none" stroke="#000" stroke-width="1.4" filter="url(#b)"/><path d="M95 222 Q97 209 112 208.500 Q129 209 132 222Z" fill="#000" filter="url(#b)"/>', 900), 0.0012, 1.8)
    B = printed('back', art('cond_b', S, f'<defs></defs><rect x="60" y="0" width="100" height="230" fill="{W}"/><path d="M72 199 H152 V230 H72Z" fill="#e6e8e6"/><path d="M72 199 H152" stroke="#b9bdb9" stroke-width=".8"/>' + flip(S, logo('dove', 101, 46, 22, N)) + smallprint(90, 62, 44, 28, 3, T, 0.7), 700), 0.6, texel=0.75)
    bottle('bottle', [S.rows([(220, 80, 144, 3.4, 2.7), (219, 76.5, 147.5, 3.75, 2.7), (216, 74.5, 149.5, 3.95, 2.7), (208, 73, 151, 4.1, 2.6), (195, 72.2, 151.8, 4.2, 2.5), (175, 72.2, 151.8, 4.2, 2.5), (145, 73.8, 150.2, 4.15, 2.4), (110, 76.5, 147.5, 4.0, 2.4), (75, 79.2, 145, 3.85, 2.4), (45, 81.5, 142.8, 3.7, 2.4), (30, 82.8, 141.500, 3.6, 2.4), (22, 84.5, 139.800, 3.45, 2.4), (14, 88.500, 135.800, 3.1, 2.3), (8, 97, 127.500, 2.2, 2.1), (5.500, 106, 118, 1, 2)])], [F, B], S)


@thing('bubble-bath', tex=384, tris=1300, ref='bubble-bath', view=(8, 6))
def bubblebath():
    S = Shot((168, 62, 408, 648), 9.2, 23); W = '#f2f2f5'; N = '#0a2a62'; g = random.Random(9)
    inner = 'M243 142 C222 220 190 330 186 420 C186 500 204 580 232 625 H344 C372 580 390 500 390 420 C386 330 354 220 333 142Z'
    base = f'<rect x="160" y="50" width="260" height="610" fill="{W}"/><path d="M160 139.500 H420" stroke="#b4b7c2" stroke-width="1.600"/>'
    foam = ''.join(f'<circle cx="{g.uniform(200, 380):.0f}" cy="{g.uniform(500, 622):.0f}" r="{g.choice((2, 2, 3, 4, 7)):.0f}" fill="{g.choice(("#f3f3f5", "#dcdde2", "#fdfdfe", "#cfd1d8"))}" opacity=".6" stroke="#cdcfd6" stroke-width=".4"/>' for i in range(330))
    front = f'<defs>{GOLD}{blur("b2", 2.5)}{blur("b6", 7)}' + '<linearGradient id="cf" gradientUnits="userSpaceOnUse" x1="290" y1="390" x2="340" y2="400"><stop offset="0" stop-color="#fdfdfd" stop-opacity="0"/><stop offset="1" stop-color="#fdfdfd"/></linearGradient><linearGradient id="sh" gradientUnits="userSpaceOnUse" x1="300" y1="390" x2="352" y2="400"><stop offset="0" stop-color="#a9abb6" stop-opacity="0"/><stop offset="1" stop-color="#a9abb6"/></linearGradient>' + blur('b1', 0.8) + f'<clipPath id="ic"><path d="{inner}"/></clipPath></defs>' + base
    front += f'<g clip-path="url(#ic)"><path d="M180 470 Q230 500 260 560 L300 640 H180Z" fill="#dddee3" filter="url(#b6)"/><path d="M400 480 Q330 500 300 640 H400Z" fill="#dcdde2" filter="url(#b6)"/>{foam}'
    front += '<path d="M282 398 C320 384 362 402 366 436 C368 462 342 474 322 488 C290 508 278 540 272 640" fill="none" stroke="url(#sh)" stroke-width="44" filter="url(#b2)" transform="translate(3 4)"/><path d="M282 398 C320 384 362 402 366 436 C368 462 342 474 322 488 C290 508 278 540 272 640" fill="none" stroke="url(#cf)" stroke-width="38" filter="url(#b1)"/><path d="M322 400 C340 404 351 416 352 436 C352 456 330 466 312 480 C284 500 268 540 262 640" fill="none" stroke="#cfd0d7" stroke-width="5" filter="url(#b2)"/><path d="M336 390 C350 390 374 402 378 436 C380 462 352 480 334 494" fill="none" stroke="#fff" stroke-width="6" filter="url(#b2)"/></g><path d="M186 392 H330 V514 H186Z" fill="#f4f4f7" opacity=".85" filter="url(#b6)"/>'
    front += '<rect x="272.500" y="55" width="32" height="44.500" rx="2" fill="#3b50b8"/><path d="M273 92 Q288 104 304 92 V99 H273Z" fill="#6f83d8"/><path d="M262 100 Q288 134 316 100 Q288 112 262 100Z" fill="#dcdde4"/>' + logo('bird', 257, 283.500, 63.500, 'url(#gold)') + logo('dove', 239, 330, 102, N)
    front += '<g fill="none" stroke="#b99a4a" stroke-width="1.500"><ellipse cx="362" cy="373" rx="15" ry="10.500"/><ellipse cx="362" cy="373" rx="10" ry="6"/></g><path d="M362 368 q4 5 0 8 q-4 -3 0 -8Z" fill="#b99a4a"/>'
    front += f'<path d="M205 405 H226 Q225 414 219 414 H212 Q206 414 205 405Z" fill="none" stroke="{N}" stroke-width="2"/><path d="M206 404 q2 -7 7 -5 q4 -4 7 0 q6 -1 5 5Z" fill="{N}"/><path d="M209 414 v3 M222 414 v3" stroke="{N}" stroke-width="2"/>' + tx(204, 436.500, 'bath soak', 20.500, N, 'Rubik', 400, 'start') + tx(204, 456, 'nourishing', 20, N, 'Rubik', 700, 'start') + f'<path d="M202 467 H352 Q360 467 360 474.500 Q360 482.500 352 482.500 H202Z" fill="{N}"/>' + tx(207, 478.200, 'for soft, smooth, happy skin', 9.500, '#fff', 'Rubik', 500, 'start') + f'<path d="M202.500 482 V510 H280" fill="none" stroke="{N}" stroke-width="1.200"/><path d="M213 488 q8 10 0 15 q-8 -5 0 -15Z" fill="#d3b562"/>' + tx(223, 495, 'with ¼', 8.600, '#b8984a', 'Rubik', 600, 'start') + tx(223, 503.500, 'moisturising cream', 8.600, '#b8984a', 'Rubik', 600, 'start') + qr(254, 573, 17, '#142a66') + tx(287, 603, '450ml', 14, '#3a3c48', 'Rubik', 400)
    F = printed('front', art('bubble_f', S, front, 1000), 0.6, art('bubble_h', S, f'<defs>{blur("b", 1.2)}{blur("b3", 5)}</defs><rect x="160" y="50" width="260" height="610" fill="#9a9a9a"/><path d="{inner}" fill="#fff" filter="url(#b3)" opacity=".35"/><path d="M160 139.500 H420" stroke="#000" stroke-width="3" filter="url(#b)"/><rect x="270" y="50" width="37" height="51" fill="#fff" filter="url(#b)"/><path d="M262 100 Q288 134 316 100Z" fill="#111" filter="url(#b)"/>', 900), 0.0013, 1.8)
    B = printed('back', art('bubble_b', S, base + '<rect x="272.500" y="55" width="32" height="30" rx="2" fill="#3b50b8"/>' + flip(S, logo('dove', 256, 222, 64, N)) + smallprint(212, 266, 152, 32, 7, N, 0.7), 700), 0.6, texel=0.75)
    bottle('bottle', [S.rows([(648, 214, 362, 3.3, 2.7), (645, 205, 371, 3.7, 2.7), (636, 200, 376, 3.95, 2.7), (608, 189, 386.500, 4.3, 2.6), (564, 178, 397, 4.65, 2.5), (520, 171.500, 404.500, 4.9, 2.4), (470, 168.300, 407.500, 5.0, 2.35), (420, 169, 407, 5.0, 2.3), (366, 173.500, 402, 4.9, 2.25), (300, 186, 389.500, 4.6, 2.2), (234, 205.500, 370.500, 4.15, 2.15), (190, 219, 357, 3.8, 2.1), (140, 236.500, 339.500, 3.35, 2.1)]), S.rows([(139, 238, 338, 3.28, 2.1), (110, 249, 327, 2.95, 2.1), (85, 258, 318, 2.6, 2.2), (70, 266, 310.500, 2.3, 2.3), (64, 270, 306.500, 2.05, 2.4), (62, 275, 301.500, 1.7, 2.4)])], [F, B], S)


@thing('body-wash', tex=384, tris=1300, ref='body-wash', view=(8, 6))
def bodywash():
    S = Shot((360, 117, 738, 975), 9.0, 21); W = '#f2f2f3'; N = '#1c2560'; BL = '#3f7bc0'
    base = f'<rect x="350" y="100" width="400" height="900" fill="{W}"/><path d="M350 184 H750 M350 258 H750" stroke="#bfc0c6" stroke-width="2"/>'
    smear = 'M437 740 C438 706 450 672 466 640 C470 604 486 570 514 548 C548 530 590 534 611 554 C650 554 676 580 677 616 C674 654 640 664 604 672 C566 682 540 688 512 704 C490 718 478 734 458 740 Q446 744 437 740Z'
    front = f'<defs>{GOLD}{blur("b3", 3)}{blur("b8", 9)}' + lin('cr', 0, 0, 0.6, 1, (0, '#ffffff'), (0.45, '#f1f0ef'), (0.75, '#dedcdb'), (1, '#cfcdcd')) + f'<clipPath id="sc"><path d="{smear}"/></clipPath></defs>' + base + '<path d="M522 117 H577 V172 Q550 192 522 172Z" fill="#f8f8f9" stroke="#d3d4d9" stroke-width="1.500"/><path d="M522 176 Q550 164 577 176 Q550 194 522 176Z" fill="#c9cad0"/><path d="M520 192 Q526 230 549 230 Q572 230 578 192Z" fill="#e6e7ea"/>'
    front += f'<path d="{smear}" fill="#8b8b93" opacity=".5" filter="url(#b8)" transform="translate(4 10)"/><path d="{smear}" fill="url(#cr)"/><g clip-path="url(#sc)"><path d="M438 735 C470 690 470 640 530 592 C560 570 590 560 614 554" fill="none" stroke="#b9b8ba" stroke-width="9" filter="url(#b3)"/><path d="M446 730 C500 680 500 640 566 600 C610 574 650 566 676 590" fill="none" stroke="#fff" stroke-width="13" filter="url(#b3)"/><path d="M470 640 C480 600 520 560 610 552" fill="none" stroke="#d5d4d5" stroke-width="7" filter="url(#b3)" transform="translate(6 10)"/><path d="M470 735 C520 690 560 684 610 668 C650 656 670 640 676 610" fill="none" stroke="#a7a6aa" stroke-width="8" filter="url(#b3)"/></g>'
    front += logo('bird', 492, 378, 103, 'url(#gold)') + logo('dove', 460, 435, 166, N) + '<g fill="none" stroke="#c19c48" stroke-width="2"><ellipse cx="451.500" cy="560" rx="33" ry="24"/><ellipse cx="451.500" cy="560" rx="22" ry="14"/></g><path d="M451.500 548 q8 10 0 18 q-8 -8 0 -18Z" fill="none" stroke="#c19c48" stroke-width="2"/><path d="M424 552 Q451 520 479 552" fill="none" stroke="#c19c48" stroke-width="7"/>'
    front += tx(549, 771, 'hydrate', 37, BL, 'Fredoka', 500, extra='textLength="122" lengthAdjust="spacingAndGlyphs" transform="translate(549 771) skewX(-9) translate(-549 -771)"') + f'<rect x="440" y="789" width="218" height="38" fill="{BL}"/>' + tx(549, 805.500, 'gently cleanses for instantly', 12.800, '#fff', 'Montserrat', 600, ls=0.2) + tx(549, 820, 'softer, smoother skin', 12.800, '#fff', 'Montserrat', 600, ls=0.2) + tx(483, 884, '0%', 45, BL, 'Montserrat', 400, 'start', extra='textLength="62" lengthAdjust="spacingAndGlyphs"') + tx(549, 864, 'sulfate', 22, BL, 'Montserrat', 500, 'start') + tx(549, 884, 'SLES', 22, BL, 'Montserrat', 500, 'start') + tx(549, 921, 'BODY WASH', 14.500, N, 'Montserrat', 600, ls=0.3)
    F = printed('front', art('wash_f', S, front, 1000), 0.6, art('wash_h', S, f'<defs>{blur("b", 1.500)}</defs><rect x="350" y="100" width="400" height="900" fill="#c0c0c0"/><path d="M350 184 H750 M350 258 H750" stroke="#000" stroke-width="4" filter="url(#b)"/><path d="M521 110 V172 M578 110 V172" stroke="#000" stroke-width="4" filter="url(#b)"/><path d="M516 188 Q524 234 549 234 Q574 234 582 188Z" fill="#000" filter="url(#b)"/>', 900), 0.0013, 1.8)
    B = printed('back', art('wash_b', S, base + flip(S, logo('dove', 497, 342, 104, N)) + smallprint(430, 408, 238, 32, 11, N, 0.7), 700), 0.6, texel=0.75)
    bottle('bottle', [S.rows([(975, 432, 666, 3.4, 2.8), (972, 416, 682, 3.75, 2.8), (962, 409, 689, 3.95, 2.8), (930, 399, 699, 4.2, 2.7), (875, 383.500, 714.500, 4.55, 2.6), (809, 370.500, 727.500, 4.85, 2.5), (743, 362.500, 735.500, 5.0, 2.4), (677, 360.500, 737.500, 5.0, 2.35), (611, 363, 735, 4.95, 2.3), (545, 371.500, 726.500, 4.8, 2.25), (479, 385.500, 712.500, 4.6, 2.2), (413, 403, 695, 4.3, 2.2), (347, 424, 674, 4.0, 2.2), (281, 448, 650, 3.65, 2.2), (222, 471.500, 626.500, 3.3, 2.3), (185, 487, 611, 3.05, 2.4)]), S.rows([(183.500, 488.500, 609.500, 2.98, 2.4), (150, 499.500, 598.500, 2.75, 2.5), (127, 508, 590, 2.5, 2.6), (120, 512, 586, 2.3, 2.6), (117, 519, 579, 1.95, 2.6)])], [F, B], S)


@thing('head-shoulders', tex=384, tris=1300, ref='head-shoulders', view=(8, 6))
def headshoulders():
    S = Shot((86, 32, 327, 684), 7.3, 21); W = '#f1f1f4'; N = '#1a3f8f'; g = random.Random(3)
    edge = 'M80 188 Q190 152 335 113'
    base = f'<defs>' + lin('cb', 0, 0, 1, 0, (0, '#2f6fd6'), (0.2, '#0d3fa8'), (0.45, '#0a2f8e'), (0.8, '#0c3da6'), (1, '#1c5cc8')) + blur('b1', 1.2) + blur('b3', 4) + f'</defs><rect x="70" y="0" width="280" height="720" fill="{W}"/><path d="{edge} V0 H80Z" fill="url(#cb)"/><path d="M80 60 H335 V50 H80Z" fill="#06205f" opacity=".6" filter="url(#b1)"/><path d="M186 70 H300 V108 L186 122Z" fill="#071f66" opacity=".55" filter="url(#b3)"/><path d="M145 82 L182 76 L172 150 L116 172Z" fill="#4b86e6" opacity=".5" filter="url(#b1)"/><path d="{edge}" fill="none" stroke="#0a2560" stroke-width="2.200"/>'
    # mint, water splashing round it, inside a sweep that comes down from the top right
    sweep = 'M154 286 C138 330 128 390 130 440 C134 476 146 494 164 516 C200 562 260 584 330 588 V286Z'
    def leaf(x0, y0, x1, y1, w, c0, c1):
        dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; vx, vy = -uy, ux; f = lambda t, s: (x0 + dx * t + vx * s * w, y0 + dy * t + vy * s * w); sh = lambda t: math.sin(math.pi * min(1, t) ** 0.72) ** 0.9; n = 22; P = []
        for sg in (1, -1):
            for i in range(n + 1): t = i / n if sg > 0 else 1 - i / n; P.append(f(t + (0.02 if i % 2 else 0), sg * sh(t) * (1.06 if i % 2 else 0.97)))
        o = '<path d="M' + ' '.join(f'{a:.1f} {b:.1f}' for a, b in P) + f'Z" fill="{c0}" stroke="#1d5a1c" stroke-width=".8"/>'; half = [f(i / n, sh(i / n)) for i in range(n + 1)] + [f(1 - i / n, 0) for i in range(n + 1)]; o += '<path d="M' + ' '.join(f'{a:.1f} {b:.1f}' for a, b in half) + f'Z" fill="{c1}" opacity=".55"/>'
        for i in range(1, 8):
            t = i / 8.5; a = f(t, 0)
            for sg in (1, -1): b = f(min(1, t + 0.15), sg * sh(t + 0.12) * 0.88); o += f'<path d="M{a[0]:.1f} {a[1]:.1f} Q{(a[0] + b[0]) / 2 + ux * 1.5:.1f} {(a[1] + b[1]) / 2 + uy * 1.5:.1f} {b[0]:.1f} {b[1]:.1f}" stroke="#1f6a20" stroke-width="1.100" fill="none" opacity=".8"/>'
        a, b = f(0, 0), f(0.97, 0); return o + f'<path d="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f}" stroke="#a6d884" stroke-width="1.500"/>'
    mint = leaf(170, 492, 126, 404, 20, '#3f9a30', '#6cbc4a') + leaf(216, 496, 270, 541, 17, '#2f8226', '#4fa43a') + leaf(170, 482, 168, 404, 27, '#4aa638', '#2f8a28') + leaf(176, 480, 270, 446, 25, '#3b9430', '#63b545') + leaf(168, 490, 226, 530, 23, '#46a236', '#2c8226') + leaf(172, 486, 224, 456, 13, '#6abf4a', '#3f9832')
    drop = lambda x, y, r: f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="#bfdcf2" stroke="#3f7fc4" stroke-width="{max(0.7, r * 0.22):.1f}"/><circle cx="{x - r * .3:.1f}" cy="{y - r * .3:.1f}" r="{r * .35:.1f}" fill="#fff"/>'
    splash = '<path d="M137 420 C130 400 138 382 134 362 C140 352 146 350 150 340 C152 356 164 352 160 368 C156 384 170 380 172 392 C178 402 168 410 160 406 C154 420 146 416 137 420Z" fill="url(#wt)" stroke="#3f7fc4" stroke-width="1.600"/><path d="M142 410 C140 392 150 386 148 368 M154 402 C152 390 162 388 160 376" stroke="#fff" stroke-width="2.200" fill="none"/>' + ''.join(drop(*q) for q in ((154, 316, 4.5), (158, 330, 5), (150, 336, 3), (176, 368, 4.5), (170, 356, 3), (184, 388, 3.5), (180, 402, 3), (188, 372, 2)))
    water = '<path d="M160 508 C190 524 230 534 250 532 C256 520 246 512 256 508 C266 512 262 500 272 500 C280 506 270 516 280 520 C290 516 288 508 300 508 C308 512 298 522 304 528 C314 528 316 520 320 526 V592 C250 588 196 560 160 508Z" fill="url(#wt)" stroke="#3f86cc" stroke-width="1.300"/>' + ''.join(f'<path d="M{x} {y} q{w * .3} {-h} {w * .55} 0 t{w * .5} 2" fill="none" stroke="{c}" stroke-width="{s}" opacity=".9"/>' for x, y, w, h, c, s in ((180, 526, 60, 4, '#fff', 2.6), (196, 542, 80, 6, '#2f76c2', 2), (214, 552, 90, 6, '#fff', 3), (230, 566, 80, 5, '#4d95d8', 2.6), (262, 548, 50, 7, '#2a6cb8', 2.2), (256, 576, 56, 3, '#fff', 2), (276, 534, 30, 8, '#fff', 2.2))) + ''.join(drop(*q) for q in ((262, 494, 3.5), (284, 498, 4), (296, 496, 3), (308, 512, 3.5), (274, 488, 2.5), (244, 516, 3)))
    front = base + '<defs>' + lin('wt', 0, 0, 0, 1, (0, '#e6f3fb'), (0.35, '#a5d2f0'), (0.7, '#5aa2dc'), (1, '#2f78c0')) + lin('sv', 0, 0, 1, 0, (0, '#d8d9e0'), (0.25, '#8a8c9a'), (0.55, '#3f4152'), (0.72, '#55576a'), (0.78, '#cfd0d8'), (1, '#eceef2')) + rad('bb', (0, '#7fc0f2'), (0.45, '#1f74cc'), (0.9, '#0b3f9c'), (1, '#0a3384'), at='cx=".55" cy=".45" r=".6"') + lin('rg', 0, 0, 1, 1, (0, '#e3e5ec'), (0.5, '#7f8494'), (1, '#c6c9d3')) + f'<clipPath id="sw"><path d="{sweep}"/></clipPath></defs>'
    front += '<path d="M128 400 C124 470 134 500 160 526 C200 578 262 604 330 606 V587 C262 584 202 562 164 516 C134 478 130 440 137 330Z" fill="url(#sv)"/><g clip-path="url(#sw)">' + splash + water + '</g><path d="M140 440 L200 520 L262 536 L236 450Z" fill="#123f16" opacity=".5" filter="url(#b3)"/>' + mint + '<ellipse cx="171" cy="487" rx="9" ry="7" fill="#14421a" opacity=".75" filter="url(#b1)"/><path d="M170 252 C146 300 134 360 131 420" fill="none" stroke="#fff" stroke-width="2.600"/><path d="M171 252 C147 300 136 360 133 420" fill="none" stroke="#c9ccd6" stroke-width="1"/><path d="M310 136 C284 144 256 162 226 192" fill="none" stroke="#4a4d5c" stroke-width="1.800"/><path d="M186 232 C178 240 172 248 168 258" fill="none" stroke="#6b6e7c" stroke-width="2"/>'
    front += '<g transform="translate(203 214) rotate(-22)"><ellipse rx="28" ry="23" fill="url(#rg)"/><ellipse rx="24.500" ry="19.500" fill="url(#bb)"/><path d="M12 -5 C6 -15 -12 -12 -13 1 C-13 12 3 15 11 8 C4 10 -6 8 -6 0 C-6 -8 4 -10 12 -5Z" fill="#fff"/></g>'
    front += tx(254, 193.500, '3', 27, '#c0186a', 'Rubik', 800, 'start') + tx(271, 184, 'Action', 13, '#b5125e', 'Montserrat', 800, 'start', extra='font-style="italic"') + tx(271, 193.500, 'FORMULA', 7.600, '#c0397c', 'Montserrat', 600, 'start', extra='textLength="40" lengthAdjust="spacingAndGlyphs"') + tx(309, 237, 'head&', 27.500, N, 'Montserrat', 700, 'end', extra='font-style="italic" textLength="80" lengthAdjust="spacingAndGlyphs"') + tx(309, 261.500, 'shoulders', 27.500, N, 'Montserrat', 700, 'end', extra='font-style="italic" textLength="125" lengthAdjust="spacingAndGlyphs"') + tx(309, 275, 'anti-dandruff shampoo', 8.300, N, 'Rubik', 600, 'end') + tx(309, 337, 'menthol', 17.500, '#234b94', 'Rubik', 600, 'end') + tx(309, 353, 'fresh', 17.500, '#234b94', 'Rubik', 600, 'end') + tx(309, 364, 'cools the scalp', 7.600, '#4467a6', 'Rubik', 500, 'end')
    front += '<g fill="none" stroke="#2c559e" stroke-width="1.300"><path d="M261 405 A23.500 23.500 0 0 1 306 405 M261 420 A23.500 23.500 0 0 0 306 420 M257 405 H310 M257 420 H310 M271 404 A13 9 0 0 1 296 404 M271 421 A13 9 0 0 0 296 421"/></g>' + tx(283.500, 416.500, '100%', 13, N, 'Rubik', 700) + qr(213, 602, 17, '#23407e')
    back = base + flip(S, tx(203, 210, 'head&', 20, N, 'Montserrat', 700, extra='font-style="italic"') + tx(203, 228, 'shoulders', 20, N, 'Montserrat', 700, extra='font-style="italic"')) + smallprint(140, 246, 140, 36, 7, N, 0.65)
    hump = f'<defs>{blur("b", 1.200)}</defs><rect x="70" y="0" width="280" height="720" fill="#fff"/><path d="{edge}" fill="none" stroke="#000" stroke-width="4" filter="url(#b)"/><path d="M80 56 H335" stroke="#000" stroke-width="4" filter="url(#b)"/><path d="M212 40 Q240 74 268 40Z" fill="#000" filter="url(#b)"/>'; h = art('hs_h', S, hump, 900)
    F = printed('front', art('hs_f', S, front, 1000), 0.7, h, 0.0012, 2.0); B = printed('back', art('hs_b', S, back, 700), 0.7, h, 0.0012, texel=1.15)
    bottle('bottle', [S.rows([(684, 146, 306, 3.0, 2.8), (681, 136, 311, 3.4, 2.8), (672, 128, 312.500, 3.6, 2.8), (645, 118.500, 313, 3.75, 2.7), (600, 106.500, 314, 3.85, 2.6), (545, 95.500, 315, 3.95, 2.5), (470, 87.500, 316.500, 4.0, 2.4), (400, 86.200, 318, 4.0, 2.4), (330, 89.500, 319.500, 3.95, 2.4), (270, 95.500, 321, 3.85, 2.4), (215, 104, 323, 3.75, 2.4), (170, 114.500, 324.500, 3.65, 2.4), (120, 129.500, 325.500, 3.5, 2.5), (80, 143, 325, 3.4, 2.6), (60, 150, 323.500, 3.35, 2.7), (50, 155, 321.500, 3.25, 2.7)]), S.rows([(49, 156, 321, 3.2, 2.7), (42, 161, 317.500, 3.05, 2.7), (37, 168, 312, 2.75, 2.7), (33.500, 182, 300, 2.2, 2.6), (32, 200, 280, 1.4, 2.4)])], [F, B], S)


# ------------------------------------------------------------------ candles and the lamp
def turned(name, P, m, nu, nk=8, lo=28, wave=None, smooth=50):
    """like lathe, but its rim can wander: P = [(radius, z, how much of wave(angle) it's moved up by)], from the bottom up (the light one uses just those points)"""
    D = np.array(curve(P, nk)); n = len(P) - 1
    def fn(U, V):
        a = U * TAU; i = V * (len(D) - 1); q = [np.interp(i, np.arange(len(D)), D[:, k]) for k in range(3)]; return np.sin(a) * q[0], -np.cos(a) * q[0], q[1] + (wave(a) * q[2] if wave else 0)
    return grid(name, fn, nu, n * nk, m, lo=(lo, n), wrap=True, smooth=smooth)
def middle():
    """how far finish() will move it across to stand on its middle (for a pattern drawn by where it is)"""
    lows = {q.name for q in LOW.values() if not isinstance(q, str)}; P = np.concatenate([pts(o) for o in bpy.context.scene.collection.objects if o.type == 'MESH' and o.name not in lows]); return (P[:, 0].min() + P[:, 0].max()) / 2, (P[:, 1].min() + P[:, 1].max()) / 2
def flame(name, at, h, r=0.0032):
    F = mat('flame', make=lambda n: dict(col=n.ramp(n.map(n.xyz()[2], at[2], at[2] + h, 0, 1, False), [(0, '#ffcf66'), (0.2, '#ffec9e'), (0.55, '#fff7cc'), (1, '#fff4b8')]), gloss=0.0)); k = h / 0.0155
    return place(lathe(name, curve([(0.0002, 0), (r * 0.68, 0.0016 * k), (r, 0.0046 * k), (r * 0.86, 0.0082 * k), (r * 0.5, 0.0118 * k), (r * 0.18, 0.0144 * k), (0, 0.0155 * k)], 5), F, 32, 10, 180), at)


@thing('candle-jar', tex=256, tris=1000, ref='candle-jar', view=(15, 24), ao=0.45)
def candlejar():
    R = 0.040; r = 0.0374; H = 0.09; top = 0.0665
    # cream wax, warmer where the flame shines through it
    def wax(n):
        x, y, z = n.xyz(); d = n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))); up = n.map(z, 0.03, top, 0, 1); near = n.mul(n.map(d, 0.002, 0.030, 1, 0), n.map(z, top - 0.004, top - 0.001))
        c = n.mix('#efe6d2', '#f7efdd', up); c = n.mix(c, '#ffe2ad', near); return dict(col=n.mix(c, '#fff6e2', n.mul(n.map(d, 0.0045, 0.0085, 1, 0), near)), gloss=n.map(near, 0, 1, 0.35, 0.8), bump=n.bump(n.noise(0.012, 2), 0.0004))
    lathe('wax', [(0, 0.0125), (0.0345, 0.0125), (0.0368, 0.0135), (r + 0.0002, 0.016), (r + 0.0002, top + 0.0016), (r - 0.0004, top + 0.0012), (r - 0.003, top), (0.018, top - 0.0004), (0.006, top - 0.0012), (0, top - 0.0014)], mat('wax', make=wax), 96, 30)
    tube('wick', [(0, 0, top - 0.004), (0.0002, 0, top + 0.004), (0.0009, 0, top + 0.0100)], [0.0011, 0.0010, 0.0009], mat('wick', '#17120f', 0.1), 10, 5, 4, 1)
    flame('flame', (0.0007, 0, top + 0.0066), 0.0165, 0.0029)
    G = mat('glass', glass=('#f1f6f4', 0.10))
    lathe('glass', [(0, 0), (0.0365, 0), (0.0392, 0.0012), (R, 0.004), (R, H - 0.002), (R - 0.0006, H - 0.0004), (R - 0.0013, H), (R - 0.0021, H - 0.0005), (r, H - 0.002), (r, top)], G, 96, 30)
    # the rim and the thick foot catch the light
    lathe('rim', [(R + 0.0002, H - 0.0022), (R + 0.0001, H - 0.0003), (R - 0.0013, H + 0.0004), (r - 0.0002, H - 0.0003), (r - 0.0002, H - 0.0022)], mat('rim', glass=('#cfdcd8', 0.42)), 96, 30)
    ft = lambda n: dict(col=n.mix(n.ramp(n.map(n.xyz()[2], 0, 0.0125, 0, 1, False), [(0.0, '#97a3a0'), (0.12, '#dfe6e4'), (0.3, '#b7c2bf'), (0.55, '#e6ecea'), (0.8, '#c6d0cd'), (0.95, '#8f9b98')]), '#f7faf9', n.map(n.noise(0.02, 2, at=n.scale(n.obj(), (1, 1, 5))), 0.5, 0.68, 0, 0.8)), gloss=0.95)
    lathe('foot', [(0, 0.0004), (0.0362, 0.0004), (0.0388, 0.0018), (0.0394, 0.0045), (0.0392, 0.0110), (0.0372, 0.0128)], mat('foot', make=ft), 96, 30)      # (the thick clear foot, painted: glass in glass comes out black)


@thing('candle', tex=256, tris=1000, ref='candle', view=(10, 16), ao=0.3)
def candle():
    H = 0.15; R = 0.0375; F = 0.108
    glow = [(0, '#f0c070'), (0.25, '#f8cb76'), (0.44, '#ffda79'), (0.565, '#ffe07b'), (0.625, '#fef2b4'), (0.71, '#fff7c6'), (0.80, '#fff0aa'), (0.89, '#fee488'), (0.97, '#fbdc8c')]
    def wax(n):
        x, y, z = n.xyz(); t = n.add(n.math('DIVIDE', z, H), n.mul(n.math('SUBTRACT', n.noise(0.03, 2), 0.5), 0.05)); d = n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))); inn = n.mul(n.map(d, 0.0325, 0.0345, 1, 0), n.map(z, F - 0.004, F + 0.002)); rim = n.mul(n.mul(n.map(d, 0.0325, 0.0345), n.map(d, 0.0372, 0.0362)), n.map(z, 0.13, 0.138))
        c = n.ramp(t, glow); c = n.mix(c, n.ramp(n.map(z, F, H, 0, 1, False), [(0, '#fff8d2'), (0.5, '#fff2b6'), (1, '#fde6a4')]), inn); c = n.mix(c, '#f2cf8c', n.mul(rim, 0.65)); return dict(col=c, gloss=0.22, bump=n.bump(n.add(n.noise(0.014, 3), n.mul(n.noise(0.0015, 2), 0.12)), 0.0009))
    wave = lambda a: 0.0024 * np.sin(2 * a + 0.9) + 0.0020 * np.sin(3 * a - 0.7) + 0.0009 * np.sin(5 * a + 2) - 0.0040
    turned('wax', [(0.0005, 0, 0), (0.0345, 0, 0), (0.0368, 0.0010, 0), (R, 0.0035, 0), (R, 0.05, 0), (R, 0.100, 0), (R * 0.998, 0.125, 0), (R, 0.1405, 1), (R - 0.0006, 0.1475, 1), (R - 0.0021, H - 0.0003, 1), (R - 0.0040, 0.1478, 1), (R - 0.0049, 0.1425, 1), (R - 0.0053, 0.128, 0.3), (R - 0.0062, F + 0.004, 0), (R - 0.012, F, 0), (0.0005, F, 0)], mat('wax', make=wax), 128, 6, 30, wave)
    lathe('cup', [(0.0052, F - 0.001), (0.0048, F + 0.004), (0.0036, F + 0.006), (0.0012, F + 0.0075)], mat('cup', '#f7e7b8', 0.2), 32, 10); flame('bulb', (0, 0, F + 0.0055), 0.021, 0.0044)


@thing('mosaic-lamp', tex=384, tris=900, ref='mosaic-lamp', view=(12, 16), ao=0.4)
def mosaiclamp():
    R = 0.045; H = 0.15; C = TAU * R * 100; N = 10; D = C / N; g = random.Random(12); s = D / math.sqrt(2)      # (N circles round it, each lapping over the next: petals where they cross, a diamond in the middle of each)
    PAL = ('#e6dcc6', '#dfd9c4', '#e9dec9', '#ecdec0', '#ecd6b8', '#dfe1d0', '#e8dcd4', '#efe6d2', '#e3d4bd', '#dbddcd', '#ece0c8', '#ebcfae', '#e8e0d0')
    def pieces(fill, line):
        """every tile: fill(points in the middle) gives its colour"""
        o = ''; r = s / math.sqrt(2) * 0.985; f = lambda *p: ' '.join(f'{q:.3f}' for q in p); y0, y1 = 1.95, 13.05
        o += f'<g clip-path="url(#mid)">'
        for j in range(-1, 12):
            for i in range(-1, N * 2 + 2):
                if (i + j) % 2: continue
                cx, cy = i * D / 2, y0 + j * D / 2; w = i % (2 * N); h = D / 2      # (cx, cy): where four petals meet; the diamonds sit between, the petals run on the slant
                for sx, sy in ((1, 1), (1, -1)):
                    x1, y1_ = cx + sx * h, cy + sy * h; o += f'<path d="M{f(cx, cy)} A{f(r, r)} 0 0 1 {f(x1, y1_)} A{f(r, r)} 0 0 1 {f(cx, cy)}Z" fill="{fill(w, j, sy)}" {line}/>'
                q = [(cx + h, cy - h), (cx + 2 * h, cy), (cx + h, cy + h), (cx, cy)]; o += f'<path d="M{f(*q[0])} ' + ' '.join(f'A{f(r, r)} 0 0 0 {f(*q[(k + 1) % 4])}' for k in range(4)) + f'Z" fill="{fill(w, j, 9)}" {line}/>'
        o += '</g>'; n = 33; k = C / n
        for i in range(n):
            for y, h in ((0.32, 1.5), (13.18, 1.5)): o += f'<rect x="{i * k + 0.05:.3f}" y="{y}" width="{k - 0.1:.3f}" height="{h}" rx=".06" fill="{fill(i, y, 5)}" {line}/>'
        return o
    page = lambda nm, body: svg('bk_' + nm, 2200, int(2200 * 15 / C), f'<svg x="0" y="0" width="2200" height="{int(2200 * 15 / C)}" viewBox="0 0 {C} 15" preserveAspectRatio="none"><defs><clipPath id="mid"><rect x="0" y="1.92" width="{C}" height="11.16"/></clipPath><filter id="b" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation=".035"/></filter></defs>{body}</svg>')
    col = {}
    def paint(*k): return col.setdefault(k, g.choice(PAL))
    pic = page('mosaic', f'<rect width="{C}" height="15" fill="#f2ecdd"/>' + pieces(paint, 'stroke="#a99f86" stroke-width=".20"').replace('<g clip', '<g data-a="1" clip') + pieces(paint, 'stroke="#f2ecdd" stroke-width=".13"').replace('<g clip', '<g data-b="1" clip'))
    hgt = page('mosaic_h', f'<rect width="{C}" height="15" fill="#000"/><g filter="url(#b)">' + pieces(lambda *k: '#fff', 'stroke="#000" stroke-width=".19"') + '</g>')
    def out(n):
        c, _ = n.img(pic, ext='REPEAT'); h = n.xyz(n.img(hgt, ext='REPEAT')[0])[0]; pearl = n.noise(0.006, 3, distort=1.5); c = n.mix(c, n.ramp(pearl, [(0.3, '#e9c9a4'), (0.5, '#efe8d6'), (0.7, '#cfdccb')]), n.mul(h, 0.30)); return dict(col=c, gloss=n.map(h, 0, 1, 0.12, 0.72), bump=n.bump(n.add(h, n.mul(n.noise(0.004, 3), 0.25)), 0.0013))
    def inn(n):
        c, _ = n.img(pic, ext='REPEAT'); z = n.xyz()[2]; return dict(col=n.mix(n.mix(c, '#ffe2a8', 0.6, 'MULTIPLY'), n.ramp(n.map(z, 0.0, H, 0, 1, False), [(0, '#ffe3a2'), (0.5, '#ffe6b4'), (1, '#fbe6c2')]), 0.7), gloss=0.35, bump=n.bump(n.noise(0.004, 2), 0.0004))
    A = mat('mosaic', make=out, texel=1.25); B = mat('inside', make=inn, texel=0.6); r = R - 0.0032
    lathe('lamp', [(0, 0), (R - 0.0025, 0), (R - 0.0005, 0.0012), (R, 0.004), (R, 0.075), (R, H - 0.0022), (R - 0.0007, H - 0.0004), (R - 0.0016, H), (r + 0.0006, H - 0.0004), (r, H - 0.002), (r, 0.075), (r, 0.006), (r - 0.003, 0.0035), (0, 0.0035)], [A, B], 128, 32, 40, mats=[0] * 7 + [1] * 6)


# ------------------------------------------------------------------ the kitchen
@thing('mug', tex=256, tris=1500, ref='mug', view=(-14, 26))
def mug():
    W = mat('china', '#ebebe7', 0.85, texel=0.8); H = 0.10; T = 0.0868
    out = curve([(0.0300, 0.0008), (0.0325, 0.0030), (0.0345, 0.010), (0.0378, 0.026), (0.0412, 0.050), (0.0436, 0.074), (0.0448, 0.093)], 4); lo_ = [(0.0300, 0.0008), (0.0325, 0.0030), (0.0345, 0.010), (0.0378, 0.026), (0.0412, 0.050), (0.0436, 0.074), (0.0448, 0.093)]; top = [(0.0450, 0.0978), (0.0446, 0.0994), (0.0436, H), (0.0426, 0.0995), (0.0420, 0.0978), (0.0416, 0.090), (0.0411, T - 0.004)]
    lathe('mug', [(0, 0.0012), (0.027, 0.0012), (0.0275, 0)] + out + top, W, 96, None); o = bpy.data.objects['mug']; lathe('mug_l', [(0, 0.0012), (0.0275, 0)] + lo_ + top, W, 28, None); LOW['mug'] = bpy.data.objects['mug_l']; LOW.pop('mug_l')
    tube('handle', [(0.0415, 0, 0.0870), (0.0520, 0, 0.0898), (0.0640, 0, 0.0870), (0.0722, 0, 0.0755), (0.0728, 0, 0.0610), (0.0668, 0, 0.0460), (0.0545, 0, 0.0335), (0.0375, 0, 0.0265)], [0.0076, 0.0066, 0.0062, 0.0061, 0.0061, 0.0062, 0.0066, 0.0076], W, 24, 8, 8, 2, flat=0.72)
    TEAX = middle()[0]
    # the tea: dark in the middle, amber where it's thin at the edge
    def tea(n):
        x, y, z = n.xyz(); x = n.add(x, 0.0); d = n.math('SQRT', n.add(n.mul(n.add(x, TEAX), n.add(x, TEAX)), n.mul(y, y))); return dict(col=n.ramp(n.add(n.map(d, 0.0, 0.0414, 0, 1, False), n.mul(n.math('SUBTRACT', n.noise(0.02, 2), 0.5), 0.10)), [(0, '#551a05'), (0.6, '#662307'), (0.85, '#84380d'), (0.96, '#ae6424'), (1, '#c07f3c')]), gloss=0.95)
    lathe('tea', [(0.0416, T + 0.0004), (0.0405, T), (0.025, T), (0, T)], mat('tea', make=tea), 72, 28)
    # the bag, floating, one corner up; its string goes up over the rim to a little tag
    def bag(n):
        u, v, _ = n.xyz(n.uv()); ed = n.math('MINIMUM', n.math('MINIMUM', u, n.math('SUBTRACT', 1, u)), n.math('MINIMUM', v, n.math('SUBTRACT', 1, v))); sp = n.noise(0.0016, 4, 0.7); c = n.ramp(sp, [(0.35, '#7a3a10'), (0.5, '#a8591b'), (0.7, '#c47a30')]); return dict(col=n.mix('#cf9348', c, n.map(ed, 0.05, 0.09)), gloss=0.55, bump=n.bump(n.add(sp, n.mul(n.wave(0.004, 'X', 3), 0.4)), 0.0007))
    def pil(U, V):
        x = (U - 0.5) * 0.040; y = (V - 0.5) * 0.036; h = 0.0062 * (np.clip(np.sin(U * math.pi), 0, 1) * np.clip(np.sin(V * math.pi), 0, 1)) ** 0.5; a = math.radians(38); return x * math.cos(a) - y * math.sin(a) + 0.006, x * math.sin(a) + y * math.cos(a) - 0.010, T - 0.0022 + h + (x * 0.05 + y * 0.10)
    grid('bag', pil, 40, 36, mat('bag', make=bag), lo=(6, 6), smooth=180)
    a = math.radians(62); c, s = math.cos(a), math.sin(a); P = [(0.0085, 0.006, T + 0.0022), (0.0140, 0.020, 0.0915), (0.0432 * c, 0.0432 * s, H + 0.0007), (0.0457 * c, 0.0457 * s, 0.0975), (0.0452 * c, 0.0452 * s, 0.088), (0.0442 * c + 0.0008, 0.0442 * s, 0.074), (0.0432 * c + 0.0004, 0.0432 * s, 0.064)]
    tube('string', P, 0.00045, mat('string', '#efeadc', 0.1), 8, 3, 8, 2)
    tag = mat('tag', make=lambda n: (lambda u, v, _: dict(col=n.mix('#f4ecd4', '#c8492e', n.mul(n.mul(n.map(u, 0.13, 0.15), n.map(u, 0.87, 0.85)), n.mul(n.map(v, 0.2, 0.22), n.map(v, 0.62, 0.60)))), gloss=0.15))(*n.xyz(n.uv())), texel=1.0)
    t = box('tag', (0.017, 0.0007, 0.020), tag, (0, 0, 0)); place(t, (0.0428 * c + 0.0005, 0.0428 * s + 0.0004, 0.0545), (-6, 0, math.degrees(a) + 90))


@thing('board', tex=256, tris=500, ref='board', view=(-34, 34), ao=0.6)
def board():
    W, D, H = 0.38, 0.26, 0.016; r = 0.042; o = []
    for cx, cy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)): o += [(cx * (W / 2 - r) + math.cos(math.radians(a0 + i * 90 / 8)) * r, cy * (D / 2 - r) + math.sin(math.radians(a0 + i * 90 / 8)) * r) for i in range(9)]
    hole = [(-W / 2 + 0.053 + math.cos(i / 24 * TAU) * 0.027, D / 2 - 0.050 + math.sin(i / 24 * TAU) * 0.0175) for i in range(24)]
    KN = [(-0.005, 0.045), (-0.035, 0.010), (0.022, -0.012), (0.095, -0.010), (-0.020, -0.062), (0.135, 0.070), (-0.120, -0.040), (0.070, 0.095)]
    def bamboo(n):
        x, y, z = n.xyz(); st = n.math('FLOOR', n.math('DIVIDE', n.add(y, 0.5), 0.0205)); fr = n.math('FRACT', n.math('DIVIDE', n.add(y, 0.5), 0.0205)); tone = n.noise(1.0, 0, at=n.vec(n.mul(st, 3.71), n.mul(st, 1.37), 0.5)); streak = n.noise(1.0, 5, 0.7, at=n.vec(n.add(n.mul(x, 9), n.mul(st, 5.3)), n.mul(y, 900), n.mul(z, 500))); fine = n.noise(1.0, 3, 0.6, at=n.vec(n.mul(x, 40), n.mul(y, 2600), n.mul(z, 1500)))
        c = n.ramp(n.add(n.mul(streak, 0.80), n.mul(tone, 0.22)), [(0.34, '#d09a66'), (0.5, '#e2b483'), (0.64, '#f0cba1')]); c = n.mix(c, '#b07a45', n.mul(n.map(fine, 0.50, 0.70), 0.7))
        k = 0.0; wob = n.mul(n.math('SUBTRACT', n.noise(0.006, 3), 0.5), 0.010)
        for i, (kx, ky) in enumerate(KN): dx = n.math('DIVIDE', n.add(n.math('SUBTRACT', x, kx), wob), 0.0125 + 0.003 * (i % 3)); dy = n.math('DIVIDE', n.add(n.math('SUBTRACT', y, ky), wob), 0.0095); k = n.math('MAXIMUM', k, n.map(n.math('SQRT', n.add(n.mul(dx, dx), n.mul(dy, dy))), 0.1, 1.15, 1, 0))
        spots = n.noise(1.0, 4, 0.7, at=n.vec(n.mul(x, 170), n.mul(y, 700), 0)); c = n.mix(c, '#a0652f', n.mul(k, n.map(spots, 0.38, 0.58, 0.10, 0.95)))
        seam = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', fr, 0.5)), 0.480, 0.497); lay = n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.math('DIVIDE', z, H / 3 + 1e-6)), 0.5)); side = n.mul(n.map(z, H - 0.0028, H - 0.0036), n.map(z, 0.0028, 0.0036)); c = n.mix(c, '#a8703c', n.mul(seam, 0.22)); c = n.mix(c, '#b9804a', n.mul(side, 0.40)); c = n.mix(c, '#7d4d24', n.mul(side, n.mul(n.map(lay, 0.44, 0.49), 0.7)))
        return dict(col=c, gloss=0.28, bump=n.bump(n.add(n.mul(streak, 0.7), n.mul(fine, 0.4)), 0.0004))
    l = slab('board', o, H, [mat('bamboo', make=bamboo, texel=0.7), mat('top', make=bamboo, texel=1.8)], bevel=0.0026, seg=4, lo=1, holes=(hole,)); place(l, rot=(-90, 0, 0))
    for q in (l, LOW[l.name]): q.data.polygons.foreach_set('material_index', [1 if p.normal.z > 0.9 else 0 for p in q.data.polygons])


def sweep(name, P, m, n=40, k=8, klo=2, edge=0.70, e=3.2, caps=True):
    """a handle: P = [(x, z, half its thickness, half its width across y)] along it (cm), squarish; m = [the handle, the strip down its outside]"""
    P = [tuple(q / 100 for q in p) for p in P]; sup = [(math.copysign(abs(math.cos(t)) ** (2 / e), math.cos(t)), math.copysign(abs(math.sin(t)) ** (2 / e), math.sin(t))) for t in (i / n * TAU for i in range(n))]; LO = [(1, -0.72), (1, 0.72), (0.62, 1), (-0.62, 1), (-1, 0.62), (-1, -0.62), (-0.62, -1), (0.62, -1)]
    def make(kk, sec, nm):
        C = curve(P, kk); V, F, MI = [], [], []; q = len(sec)
        for i, (x, z, t, w) in enumerate(C):
            a, b = C[max(i - 1, 0)], C[min(i + 1, len(C) - 1)]; dx, dz = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dz) or 1; ox, oz = -dz / L, dx / L      # (outward: to the left of the way it runs, going out along the top and down)
            V += [(x + ox * r * t, s * w, z + oz * r * t) for r, s in sec]
        for i in range(len(C) - 1):
            for j in range(q): j2 = (j + 1) % q; F.append((i * q + j, i * q + j2, (i + 1) * q + j2, (i + 1) * q + j)); r_ = min(sec[j][0], sec[j2][0]); MI.append(0 if r_ < edge - 0.001 else 2 if len(m) > 2 and len(sec) > 8 and r_ < edge + 0.17 else 1)
        if caps: F += [tuple(range(q))[::-1], tuple((len(C) - 1) * q + j for j in range(q))]; MI += [0, 0]
        o = mesh(nm, V, F, m, None); o.data.polygons.foreach_set('material_index', MI); shade(o, 40); return o
    o = make(k, sup, name); LOW[o.name] = make(klo, LO, name + '_lo'); return o
def beak(name, body, z0, z1, out, wide, m):
    """a pointed spout, open at the top: body(z) = how far out the kettle's side is there; out: how far it sticks out at the top (m). One sheet, light enough as it is"""
    def fn(U, V):
        t = V; s = (0.5 - U) * 2; z = z0 + (z1 - z0) * t; b = np.vectorize(body)(z); w = np.maximum(wide * t ** 0.75, 1e-5); a = np.abs(s) ** 1.35; return -(b * 0.965 + (out * t + b * 0.035) * (1 - a)), s * w, z
    return grid(name, fn, 24, 12, m, lo=(12, 6), smooth=60)      # (not same(): the bake of the other parts would spill over the edges of its patch)
CHROME = lambda: mat('chrome', '#c6c8cc', 0.92, True, texel=0.8)


@thing('kettle-old', tex=384, tris=2300, ref='kettle-old', view=(0, 5), cage=0.004)
def kettleold():
    W = mat('white', make=lambda n: dict(col='#ececea', gloss=0.88)); CH = CHROME(); BK = mat('line', '#1b1c1f', 0.6); k = lambda *P: [(r / 100, z / 100) for r, z in P]
    body = k((8.33, 2.85), (8.24, 4.6), (8.15, 6.4), (8.08, 8.2), (7.97, 9.7), (7.80, 11.2), (7.56, 12.8), (7.24, 14.4), (6.80, 16.0), (6.24, 17.5), (5.60, 18.9), (4.98, 20.0), (4.62, 20.75))
    lathe('base', k((0, 0), (8.2, 0), (8.48, 0.15), (8.52, 0.45), (8.38, 0.72), (8.26, 0.95), (8.26, 1.9)), W, 112, 32); lathe('band', k((8.26, 1.88), (8.44, 1.94), (8.48, 2.05), (8.48, 2.68), (8.44, 2.8), (8.30, 2.87)), CH, 112, 32)
    turn2('body', curve(body, 4), body[::2], W, 112, 32)
    for nm, r_, z_ in (('l1', 8.40, 2.86), ('l2', 8.37, 1.92), ('l3', 4.70, 20.74)): lathe(nm, k((r_ - 0.1, z_ - 0.07), (r_ + 0.03, z_ - 0.05), (r_ + 0.03, z_ + 0.05), (r_ - 0.1, z_ + 0.07)), BK, 112); onto(bpy.data.objects[nm])
    lathe('ring', k((4.60, 20.72), (4.74, 20.78), (4.76, 21.05), (4.62, 21.12)), CH, 96, 28); turn2('lid', curve(k((4.70, 21.10), (4.86, 21.22), (4.80, 21.45), (4.40, 21.82), (3.60, 22.22), (2.40, 22.56), (1.10, 22.72), (0, 22.75)), 4), k((4.70, 21.10), (4.86, 21.30), (4.40, 21.82), (2.90, 22.44), (0, 22.75)), W, 96, 28)
    tube('loop', [(-0.0128, 0, 0.2215), (-0.0124, 0, 0.2275), (-0.0092, 0, 0.2335), (0, 0, 0.2362), (0.0092, 0, 0.2335), (0.0124, 0, 0.2275), (0.0128, 0, 0.2215)], [0.0052, 0.0044, 0.0040, 0.0039, 0.0040, 0.0044, 0.0052], W, 20, 7, 8, 2)
    B = np.array(body); beak('spout', lambda z: float(np.interp(z, B[:, 1], B[:, 0])), 0.160, 0.2045, 0.0355, 0.021, CH)
    # the handle: out from under the lid, down to a bar that joins it to the side; chrome all down the outside
    sweep('handle', [(4.0, 20.1, 0.70, 1.15), (5.4, 20.45, 0.85, 1.25), (7.0, 20.45, 0.95, 1.3), (8.5, 19.75, 0.98, 1.3), (9.7, 18.2, 0.98, 1.3), (10.5, 16.0, 0.95, 1.3), (10.9, 13.2, 0.92, 1.3), (10.98, 10.2, 0.90, 1.3), (10.98, 7.15, 0.88, 1.3)], [mat('whiteh', '#ececea', 0.88, texel=1.9), CH, BK], n=96, edge=0.45); box('bar', (0.041, 0.024, 0.0075), W, (0.0985, 0, 0.0700), r=0.0022, seg=3)
    lathe('switch', k((1.35, 0), (1.35, 0.35), (1.25, 0.45), (0, 0.5)), mat('switch', '#1d1e21', 0.7), 48, 14, squash=(1, 0.62)); place(bpy.data.objects['switch'], (0.0665, 0, 0.2125), (0, 2, 0)); torus('switchring', 0.0135, 0.0011, CH, (0.0665, 0, 0.2145), (0, 2, 0), 48, 10, (14, 4)); warp(bpy.data.objects['switchring'], lambda p: np.c_[p[:, 0], p[:, 1] * 0.66, p[:, 2]])


@thing('kettle-new', tex=384, tris=2500, ref='kettle-new', view=(0, 4), cage=0.004)
def kettlenew():
    k = lambda *P: [(r / 100, z / 100) for r, z in P]; CH = CHROME(); GR = mat('gloss', '#8f999a', 0.75, texel=0.9); DK = mat('dark', '#17191a', 0.3, texel=0.4)
    L = mat('matt', make=lambda n: dict(col=n.mix('#8d9192', '#959999', n.noise(0.004, 3)), gloss=0.22, bump=n.bump(n.noise(0.0009, 3, 0.7), 0.00035)), texel=0.8); GP = mat('grip', make=lambda n: dict(col='#80898b', gloss=0.35, bump=n.bump(n.noise(0.0008, 2), 0.0002)), texel=1.3)
    for x, y in ((-4.2, -3.2), (4.2, -3.2), (0, 4.8)): cyl('foot%d' % (x * 10), 0.007, 0.008, 0.006, DK, (x / 100, y / 100, 0), seg=24, lo=8)
    turn2('base', k((0, 0.4), (5.0, 0.4), (6.2, 0.55), (7.05, 0.85), (7.55, 1.25), (7.74, 1.65)), k((0, 0.4), (5.0, 0.4), (7.05, 0.85), (7.74, 1.65)), GR); turn2('band', k((7.74, 1.62), (7.84, 1.70), (7.86, 2.36), (7.78, 2.46), (7.30, 2.50)), k((7.74, 1.62), (7.86, 1.72), (7.86, 2.40), (7.30, 2.50)), CH); lathe('gap', k((7.32, 2.45), (7.32, 2.80)), DK, 64, 28)
    low = k((7.30, 2.72), (7.62, 2.74), (7.74, 2.86), (7.73, 3.4), (7.64, 5.6), (7.53, 8.7), (7.38, 11.6), (7.22, 13.4), (6.98, 14.8), (6.66, 15.7), (6.50, 15.95)); turn2('low', curve(low, 4), k((7.30, 2.72), (7.74, 2.86), (7.62, 6.2), (7.38, 11.6), (6.98, 14.8), (6.50, 15.95)), L)
    torus('ring', 0.0648, 0.0027, CH, (0, 0, 0.1606), seg=112, side=14, lo=(28, 5)); turn2('up', k((6.20, 16.1), (6.20, 19.5), (6.20, 22.75), (6.13, 23.0), (5.98, 23.1), (5.78, 23.12), (5.72, 23.02), (5.62, 23.04), (5.5, 23.14), (2.5, 23.22), (0, 23.24)), k((6.20, 16.1), (6.20, 22.80), (5.95, 23.12), (0, 23.24)), GR)
    # the ring on the lid: chrome outside, grey within
    q = lathe('knob', k((0.92, -0.55), (1.18, -0.62), (1.24, -0.68), (1.36, -0.66), (1.42, -0.55), (1.42, 0.55), (1.36, 0.66), (1.24, 0.68), (1.18, 0.62), (0.92, 0.55), (0.92, -0.55)), [CH, GR], 64, None, 30, mats=[1, 1, 0, 0, 0, 0, 0, 1, 1, 1]); l = lathe('knob_lo', k((0.92, -0.58), (1.36, -0.66), (1.42, -0.52), (1.42, 0.52), (1.36, 0.66), (0.92, 0.58), (0.92, -0.58)), [CH, GR], 20, None, 30, mats=[1, 0, 0, 0, 1, 1]); LOW.pop('knob_lo'); LOW['knob'] = l; place(q, (-0.0025, 0, 0.2452), (90, 0, 0))
    B = np.array([(0.062, 0.16), (0.062, 0.24)]); beak('spout', lambda z: 0.062, 0.176, 0.2272, 0.0262, 0.0185, mat('steel', '#cfcecb', 0.85, True, texel=0.5))
    sweep('handle', [(5.7, 21.6, 0.95, 1.1), (6.9, 21.7, 1.05, 1.2), (8.0, 21.45, 1.05, 1.3), (9.0, 20.7, 0.98, 1.32), (9.85, 19.3, 0.92, 1.32), (10.45, 17.4, 0.90, 1.32), (10.9, 15.2, 0.88, 1.3), (11.3, 13.2, 0.84, 1.26), (11.66, 11.6, 0.70, 1.15), (11.85, 10.95, 0.35, 0.8)], [GP, CH], n=64, edge=0.42, klo=1)
    # the strip down its back, the lever on its foot
    sweep('spine', [(6.15, 22.6, 0.30, 1.35), (6.3, 19.4, 0.32, 1.35), (6.65, 16.2, 0.34, 1.35), (7.15, 13.4, 0.32, 1.3), (7.45, 10.2, 0.28, 1.25), (7.58, 7.4, 0.18, 1.1)], [GP, GP], klo=1); box('lever', (0.026, 0.026, 0.0085), mat('lever', '#c5c8ca', 0.7), (0.0835, 0, 0.0505), (0, 3, 0), 0.0028, 4, 1)
    # the badge
    pic = svg('bk_morphy', 1200, 260, '<rect width="1200" height="260" fill="#d9dbdc"/><rect x="26" y="26" width="1148" height="208" rx="104" fill="#5d6769"/><text x="600" y="168" text-anchor="middle" font-family="Fredoka" font-weight="500" font-size="138" fill="#f4f5f5" textLength="1010" lengthAdjust="spacingAndGlyphs">morphy richards</text>')
    hw, hh, R = 0.0242, 0.0051, 0.0620
    def pill(U, V):
        x = np.sin((U - 0.5) * math.pi) * hw; e = np.clip(np.abs(x) - (hw - hh), 0, hh); h = np.sqrt(np.clip(hh * hh - e * e, 0, None)); v = np.clip((V - 0.1) / 0.8, 0, 1); lift = np.where((V > 0.05) & (V < 0.95), 0.0011, -0.0006); a = x / R; return np.sin(a) * (R + lift), -np.cos(a) * (R + lift), 0.1772 + (v * 2 - 1) * h
    BX, BY = middle()
    grid('badge', pill, 60, 20, mat('badge', make=lambda n: (lambda x, y, z: (lambda c: dict(col=c, gloss=0.6))(n.img(pic, n.vec(n.map(n.math('ARCTAN2', n.add(x, BX), n.mul(n.add(y, BY), -1)), -hw / R, hw / R, 0, 1, False), n.map(z, 0.1772 - hh, 0.1772 + hh, 0, 1, False), 0))[0]))(*n.xyz()), texel=4.0), lo=(10, 10), smooth=30)


@thing('iron', set='tewkes', tex=256, tris=1450, view=(28, 14), ao=0.6, cage=0.003, unwrap=42, origin=(0, 0, 0))
def iron():
    # laid out as if it were lying flat (cm): x across, h up from the soleplate, L from the heel to the tip; then stood on its heel, leaning a little to the front
    P = lambda x, h, L: (x / 100, (6.9 - h - L * 0.105) / 100, L / 100); PU = '#6a2c9c'
    def twin(o, l): LOW.pop(l.name, None); LOW[o.name] = l; return o
    # the soleplate: boat-shaped, polished, its steam holes in two rows and up the point
    side = [(0.0, 27.9), (0.85, 27.0), (1.95, 25.2), (3.25, 22.4), (4.45, 18.8), (5.35, 14.4), (5.85, 9.6), (6.0, 5.2), (5.85, 1.9), (5.3, 0.55), (4.3, 0.05)]; w = lambda L: float(np.interp(L, [p[1] for p in side[::-1]], [p[0] for p in side[::-1]]))
    holes = [(s * (w(L) - 1.85), L) for L in (4.5, 7.5, 10.5, 13.5, 16.5, 19.2) for s in (-1, 1)] + [(s * (w(L) - 3.4), L) for L in (6, 9, 12, 15) for s in (-1, 1)] + [(0, 25.2), (0, 23.4), (-0.95, 22.2), (0.95, 22.2)]
    spots = lambda c, k: ''.join(f'<ellipse cx="{x + 6:.2f}" cy="{27.9 - L:.2f}" rx="{0.24 * k}" ry="{0.34 * k}" fill="{c}"/>' for x, L in holes)
    groove = 'M6 1.9 C7.6 4 9.9 8.6 10.7 14 C11.2 18 11.25 22 11 25.6 Q10.8 26.6 9.8 26.7 H2.2 Q1.2 26.6 1 25.6 C.75 22 .8 18 1.3 14 C2.1 8.6 4.4 4 6 1.9Z'
    pg = lambda nm, b: svg('bk_' + nm, 430, 1000, f'<svg x="0" y="0" width="430" height="1000" viewBox="0 0 12 27.9" preserveAspectRatio="none">{b}</svg>')
    col = pg('iron_sole', f'<rect width="12" height="28" fill="#d2d4d9"/><path d="{groove}" fill="none" stroke="#9fa2aa" stroke-width=".14"/>' + spots('#8d9098', 1.5) + spots('#1d1d21', 1)); hgt = pg('iron_sole_h', f'<rect width="12" height="28" fill="#fff"/><path d="{groove}" fill="none" stroke="#777" stroke-width=".2"/>' + spots('#000', 1.2))
    CH = mat('sole', make=lambda n: dict(col=n.img(col)[0], gloss=0.92, metal=True, bump=n.bump(n.xyz(n.img(hgt)[0])[0], 0.0008)), texel=1.3)
    out = [q for q in curve(side, 2)]; o = slab('sole', out + [(-x, z) for x, z in out[::-1] if x > 1e-6], 0.95, CH, bevel=0.16, seg=3, lo=1)
    for q in (o, LOW['sole']): p = pts(q) / 100; p[:, 1] = p[:, 1] + (6.9 - 0.475) / 100 - p[:, 2] * 0.105; setpts(q, p)
    # the body: purple, a white skirt, and the tank painted in as if you could see the water through it
    B = [(0.0, 4.7, 7.0), (0.5, 5.2, 7.4), (3.0, 5.55, 7.3), (8.0, 5.6, 6.7), (13.0, 5.15, 6.1), (17.0, 4.4, 5.7), (20.5, 3.4, 5.0), (23.5, 2.3, 3.7), (26.0, 1.15, 2.2), (27.3, 0.35, 1.3)]
    def body(n, k, nm):
        R = curve(B, k) if k > 1 else B; V, F, U = [], [], []
        for L, a, H in R:
            for i in range(n + 1): t = math.pi * i / n; c, s = math.cos(t), math.sin(t); V.append(P(-a * math.copysign(abs(c) ** (2 / 2.6), c), 0.8 + (H - 0.8) * max(s, 0) ** (2 / 2.3), L))
        m1 = n + 1
        for j in range(len(R) - 1):
            for i in range(n): F.append((j * m1 + i, j * m1 + i + 1, (j + 1) * m1 + i + 1, (j + 1) * m1 + i)); U += [(i / n, R[j][0] / 27.9), ((i + 1) / n, R[j][0] / 27.9), ((i + 1) / n, R[j + 1][0] / 27.9), (i / n, R[j + 1][0] / 27.9)]
        for e, r in ((0, range(m1 - 1, -1, -1)), (len(R) - 1, range(m1))): F.append(tuple(e * m1 + i for i in r)); U += [(0.02, 0.0)] * m1
        return mesh(nm, V, F, mat('body', make=skin, texel=1.2), 50, U)
    tank = 'M.10 .20 Q.10 .155 .145 .16 L.30 .185 Q.345 .195 .35 .24 L.365 .52 Q.365 .56 .33 .56 H.13 Q.09 .56 .09 .52Z'; both = lambda b: b + f'<g transform="translate(1 0) scale(-1 1)">{b}</g>'
    pb = lambda nm, b: svg('bk_' + nm, 900, 900, f'<svg x="0" y="0" width="900" height="900" viewBox="0 0 1 1" preserveAspectRatio="none">{b}</svg>')
    paint = pb('iron_body', '<defs>' + lin('pu', 0, 0, 0, 1, (0, '#7d3cb4'), (0.5, '#6a2c9c'), (1, '#571f86')) + lin('wa', 0, 0, 0, 1, (0, '#d9c4ee'), (0.32, '#cdb2ea'), (0.34, '#8f9fe0'), (1, '#6f7fd0')) + f'<clipPath id="tk"><path d="{tank}"/></clipPath></defs><rect width="1" height="1" fill="url(#pu)"/>' + both(f'<rect width=".05" height="1" fill="#efeef2"/><rect x=".05" width=".006" height="1" fill="#3d1462"/><path d="{tank}" fill="url(#wa)" stroke="#3d1462" stroke-width=".012"/><g clip-path="url(#tk)"><path d="M.08 .292 H.38" stroke="#eef2ff" stroke-width=".008"/><path d="M.15 .18 L.165 .55" stroke="#fff" stroke-width=".018" opacity=".55"/><circle cx=".27" cy=".40" r=".007" fill="#dfe6ff"/><circle cx=".24" cy=".34" r=".005" fill="#dfe6ff"/><circle cx=".29" cy=".48" r=".006" fill="#dfe6ff"/></g><path d="M.30 .47 h.04 M.31 .42 h.03 M.31 .37 h.03" stroke="#3d1462" stroke-width=".006"/>') + '<rect x=".40" y=".10" width=".20" height=".10" rx=".03" fill="#efeef2" stroke="#3d1462" stroke-width=".006"/><path d="M0 .955 H1" stroke="#3d1462" stroke-width=".008"/>')
    high = pb('iron_body_h', '<defs>' + blur('b', 0.006) + '</defs><rect width="1" height="1" fill="#777"/>' + both(f'<path d="{tank}" fill="#fff" filter="url(#b)"/><rect x=".046" width=".012" height="1" fill="#000"/>') + '<rect x=".40" y=".10" width=".20" height=".10" rx=".03" fill="#fff" filter="url(#b)"/>')
    skin = lambda n: dict(col=n.img(paint)[0], gloss=0.72, bump=n.bump(n.xyz(n.img(high)[0])[0], 0.0010))
    twin(body(56, 6, 'body'), body(12, 1, 'body_lo'))
    # the handle, all the way round to the heel, a lilac grip let into its back
    W = mat('white', '#efeef2', 0.55); grip = mat('handle', make=lambda n: (lambda u, v, _: (lambda g: dict(col=n.mix('#efeef2', '#9a68c4', g), gloss=n.map(g, 0, 1, 0.55, 0.25), bump=n.bump(n.mul(g, n.wave(0.006, 'X', at=n.scale(n.uv(), (0.30, 0, 0)))), 0.0005)))(n.mul(n.mul(n.map(u, 0.24, 0.27), n.map(u, 0.62, 0.59)), n.map(n.math('ABSOLUTE', n.math('SUBTRACT', v, 0.75)), 0.17, 0.14))))(*n.xyz(n.uv())))
    H = [(5.6, 2.0), (8.8, 1.6), (10.7, 2.5), (11.5, 5.4), (11.7, 9.4), (11.3, 13.3), (10.1, 16.7), (7.6, 19.2), (3.8, 20.4)]; tube('handle', [P(0, h, L) for h, L in H], [0.0170, 0.0160, 0.0155, 0.0150, 0.0148, 0.0150, 0.0152, 0.0150, 0.0165], grip, 28, 8, 8, 2, flat=0.84)
    # steam and spray, under your thumb; the dial underneath, by the tank
    k = (0, -0.93, 0.36)
    for nm, x, c in (('steam', -0.78, '#7d3cb4'), ('spray', 0.78, '#c9ccd6')): place(lathe(nm, [(0.0068, 0), (0.0068, 0.0042), (0.0058, 0.0056), (0, 0.0060)], mat(nm, c, 0.6), 40, 10), P(x, 11.75, 14.9), upto(k))
    dl = svg('bk_iron_dial', 300, 300, '<rect width="300" height="300" fill="#f3f2f6"/><circle cx="150" cy="150" r="138" fill="none" stroke="#6a2c9c" stroke-width="12"/>' + ''.join(f'<circle cx="{150 + 100 * math.cos(a + d):.0f}" cy="{150 + 100 * math.sin(a + d):.0f}" r="9" fill="#6a2c9c"/>' for a, c in ((-2.4, 1), (-1.2, 2), (0.1, 3)) for d in [(q - (c - 1) / 2) * 0.24 for q in range(c)]) + '<path d="M150 150 L128 232 L150 262 L172 232Z" fill="#d8232a"/><circle cx="150" cy="150" r="34" fill="#dddbe4"/>')
    at = P(0, 6.0, 9.6); D = mat('dial', make=lambda n: (lambda x, y, z: dict(col=n.img(dl, n.vec(n.map(x, -0.021, 0.021, 0, 1, False), n.map(z, at[2] - 0.021, at[2] + 0.021, 0, 1, False), 0))[0], gloss=0.5))(*n.xyz()), texel=2.2); place(lathe('dial', [(0.0210, 0), (0.0210, 0.0105), (0.0195, 0.0120), (0, 0.0122)], D, 64, 16), at, (90, 0, 0))
    # the flex: out of the heel through its rubber sleeve, a coil beside it, and the plug in the middle
    G = mat('sleeve', '#55505e', 0.3); C = mat('flex', '#e4e1ea', 0.35, texel=0.6); cx, cy = 0.108, -0.006; tube('sleeve', [P(0.2, 10.9, 2.0), P(0.9, 12.6, 1.7), P(2.0, 13.9, 1.3)], [0.0070, 0.0056, 0.0042], G, 16, 6, 6, 1)
    path = [P(1.6, 13.5, 1.45), (0.036, -0.0790, 0.0082), (0.062, -0.0720, 0.0042)] + [(cx + math.cos(a) * r, cy + math.sin(a) * r, z) for a, r, z in [(math.radians(-112 + i * 42), 0.046 - i * 0.00045, 0.0035 + max(0, i - 7) * 0.00075) for i in range(20)]]; tube('flex', path, 0.0031, C, 12, 4, 6, 1)
    box('plug', (0.040, 0.036, 0.021), W, (cx, cy - 0.002, 0.0106), (0, 0, 24), 0.0045, 4, 1); BR = mat('pin', '#c9a24a', 0.8, True)
    for i, (x, z, l) in enumerate(((0, 0.0150, 0.017), (-0.0095, 0.0070, 0.014), (0.0095, 0.0070, 0.014))): a = math.radians(24); at_ = (cx + math.cos(a) * x - math.sin(a) * 0.0225, cy - 0.002 + math.sin(a) * x + math.cos(a) * 0.0225, z); sz = (0.0042, l, 0.0030); twin(box('pin%d' % i, sz, BR, at_, (0, 0, 24)), box('pin%d_lo' % i, sz, BR, at_, (0, 0, 24)))


if __name__ == '__main__': make()
