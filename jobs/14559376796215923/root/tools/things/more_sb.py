# Sandy Bay indoors, the kitchen, dining end, lounge and hall: what's in the cupboards, drawers, fridge, freezer, ovens and dishwasher, the things on the worktops,
# the lamps, the radiators and sockets, the hall's bits. The cupboards are filled from single tins, packets and piles of crockery (js/levels/sandybay_shelf.js),
# so one little picture does for every tin of its kind.
from base import *
from base import _tube, _join
import base
MM, CM = 0.001, 0.01


# ------------------------------------------------------------------ helpers
def fl(col, gloss=0.3, metal=False, grain=None, texel=1.0):
    """a plain colour (grain=(size, depth): fine bumps)"""
    nm = f'{col}{gloss}{metal}{grain}{texel}'; return mat(nm, col, gloss, metal, texel=texel) if not grain else mat(nm, make=lambda n: dict(col=col, gloss=gloss, metal=metal, bump=n.bump(n.noise(grain[0], 4, 0.6), grain[1])), texel=texel)
def lab(path, gloss=0.35, texel=1.6, bump=None): return mat('L' + os.path.basename(path)[:40], make=lambda n: dict(col=n.img(path)[0], gloss=gloss, bump=bump and bump(n)), texel=texel)
def steel(col='#c3c6c8', gloss=0.65): return mat('steel' + col + str(gloss), make=lambda n: dict(col=n.mix(col, '#8c8f92', n.map(n.noise(0.02, 3), 0.45, 0.75, 0, 0.3)), gloss=gloss, metal=True))
def lows(o): q = LOW.get(o.name); return o if q == 'same' else q
def light(o, q): base._drop(o); LOW.pop(q.name, None); LOW[o.name] = q; return o
def cut(o, fn):
    """faces of the light one nobody ever sees taken off it: fn(normal, middle) -> True to lose it. (One that's 'same' gets its own light copy first)"""
    q = LOW.get(o.name)
    if q == 'same': q = base._dup(o, o.name + '_lo'); LOW[o.name] = q
    b = bmesh.new(); b.from_mesh(q.data); b.normal_update(); bmesh.ops.delete(b, geom=[f for f in b.faces if fn(f.normal, f.calc_center_median())], context='FACES'); b.to_mesh(q.data); b.free(); return o
def pile(name, L, q):
    """many detailed pieces made one, with one plain light shape (q) for the lot"""
    for o in L: base._drop(o); LOW.pop(o.name, None)
    LOW.pop(q.name, None); o = _join(L, name); LOW[o.name] = q; return o
def nobot(o): return cut(o, lambda n, c: n.z < -0.9)
def noback(o, k=0.6): return cut(o, lambda n, c: n.z < -0.9 or n.y > k)      # (stands on a shelf, its back to the wall)
def faces(o, fn):
    """which material each face wears: fn(normal, middle) -> number (its light one too)"""
    for q in (o, LOW.get(o.name)):
        if q and not isinstance(q, str):
            for f in q.data.polygons: f.material_index = fn(f.normal, f.center)
    return o
def turn(name, hi, lo, m, seg=64, n=14, mats=None, lomats=None, smooth=35):
    """turned: a detailed outline, and a plain one with n round for the light one"""
    o = lathe(name, hi, m, seg, None, smooth, mats); q = lathe(name + '_lo', lo, m, n, None, smooth); return light(o, q)
def T(x, y, s, fam='Oswald', w=700, fill='#fff', a='middle', extra=''): 
    def go(t): return f'<text x="{x}" y="{y}" font-family="{fam}" font-weight="{w}" font-size="{s}" fill="{fill}" text-anchor="{a}" {extra}>{t}</text>'
    return go
def ringpull(name, at, m, s=1.0):
    x, y, z = at; return onto(torus(name + 'a', 0.0085 * s, 0.0012, m, (x, y - 0.011 * s, z + 0.0014), seg=32, side=8), box(name + 'b', (0.008 * s, 0.016 * s, 0.0014), m, (x, y + 0.004 * s, z + 0.0012), r=0.0005, seg=2), cyl(name + 'c', 0.0022, 0.0022, 0.002, m, (x, y + 0.008 * s, z + 0.0004), seg=16, lo=8))


# ================================================================== TINS (a printed label, rolled rims, a ring-pull)
def tin(art, r=0.0375, h=0.105, pull=True):
    st = steel(); L = lab(art, 0.4)
    hi = [(0, 0.002), (r - 0.003, 0.002), (r - 0.002, 0), (r, 0.0012), (r, 0.003), (r - 0.0012, 0.0045), (r - 0.0012, h - 0.0045), (r, h - 0.003), (r, h - 0.001), (r - 0.001, h), (r - 0.0025, h - 0.0005), (r - 0.003, h - 0.004), (r - 0.007, h - 0.004), (r - 0.0078, h - 0.0032), (r - 0.0086, h - 0.004), (r - 0.012, h - 0.004), (r - 0.0126, h - 0.0034), (r - 0.0132, h - 0.004), (0, h - 0.004)]
    o = turn('tin', hi, [(r - 0.0004, 0), (r - 0.0004, h), (r - 0.003, h - 0.0005), (r - 0.0034, h - 0.004), (0, h - 0.004)], [st, L], 72, 14, [0, 0, 0, 0, 0, 1] + [0] * 12); noback(o, 0.8)
    if pull: ringpull('rp', (0, 0, h - 0.004), st)
def wrap(name, body, bg): return svg(name, 944, 400, f'<rect width="944" height="400" fill="{bg}"/>' + body)      # (the front of the tin is round x = 472)
def panel(x=700): return f'<g transform="translate({x} 60)"><rect width="170" height="280" fill="#fff" opacity=".92"/><path d="M14 30H156M14 62H156M14 94H156M14 126H156M14 158H156" stroke="#444" stroke-width="7"/>' + ''.join(f'<rect x="{20 + i * 9}" y="190" width="{4 + (i * 7) % 4}" height="74" fill="#111"/>' for i in range(15)) + '</g>'

@thing('sb-tin-soup', set='sandybay', tex=128, tris=90, ao=0.5)
def _():
    tin(wrap('t_soup', f"""<path d="M250 0H694V250 Q472 400 250 250Z" fill="#b3121d"/><path d="M250 0H694V236 Q472 384 250 236Z" fill="none" stroke="#f3dc9a" stroke-width="7"/>
<path d="M330 34H614L590 104 Q472 124 354 104Z" fill="#f7efdc"/>{T(472, 92, 60, 'Libre Baskerville', 700, '#14141a')('HEINZ')}{T(472, 172, 50, 'Playfair Display', 900, '#fff')('Cream of')}{T(472, 246, 78, 'Playfair Display', 900, '#fff')('Tomato')}
<ellipse cx="472" cy="336" rx="150" ry="48" fill="#f4f0e6"/><ellipse cx="472" cy="328" rx="126" ry="36" fill="#e4501f"/><path d="M400 326q40 -18 74 0t72 -2" stroke="#ffd9b0" stroke-width="9" fill="none"/>{T(472, 394, 40, 'Oswald', 700, '#f3dc9a')('SOUP')}{panel(730)}""", '#8d0d16'))
@thing('sb-tin-beans', set='sandybay', tex=128, tris=90, ao=0.5)
def _():
    B = ''.join(f'<ellipse cx="{330 + (i * 47) % 290}" cy="{298 + (i * 31) % 80}" rx="26" ry="17" fill="{"#e58a35" if i % 2 else "#d9701f"}" stroke="#a84a10" stroke-width="3" transform="rotate({i * 53 % 180} {330 + (i * 47) % 290} {298 + (i * 31) % 80})"/>' for i in range(26))
    tin(wrap('t_beans', f"""<path d="M292 26H652L620 118 Q472 146 324 118Z" fill="#1a1a1c" stroke="#e8d9a4" stroke-width="7"/>{T(472, 104, 74, 'Libre Baskerville', 700, '#fff')('HEINZ')}{T(472, 242, 124, 'Anton', 400, '#fff')('Beanz')}<rect x="280" y="270" width="384" height="130" fill="#c4521a"/>{B}{panel(730)}""", '#16a3a8'))
@thing('sb-tin-peas', set='sandybay', tex=128, tris=90, ao=0.5)
def _():
    B = ''.join(f'<circle cx="{318 + (i * 61) % 312}" cy="{286 + (i * 37) % 96}" r="25" fill="{["#6fb52e", "#82c93c", "#5aa022"][i % 3]}" stroke="#2f6a14" stroke-width="3"/><circle cx="{311 + (i * 61) % 312}" cy="{278 + (i * 37) % 96}" r="7" fill="#d9f2b4"/>' for i in range(30))
    tin(wrap('t_peas', f"""<rect x="280" y="0" width="384" height="400" fill="#f2f4e2"/><path d="M280 0H664V110 Q472 160 280 110Z" fill="#176b35"/>{T(472, 92, 62, 'Oswald', 700, '#fff')('Batchelors')}{T(472, 196, 64, 'Archivo Black', 400, '#176b35')('MUSHY')}{T(472, 262, 72, 'Archivo Black', 400, '#176b35')('PEAS')}{B}{panel(730)}""", '#1f8a45'))
@thing('sb-tin-peaches', set='sandybay', tex=128, tris=90, ao=0.5)
def _():
    P = ''.join(f'<g transform="translate({x} {y}) rotate({a})"><path d="M-64 26 C-60 -40 60 -40 64 26 C40 44 -40 44 -64 26Z" fill="#f7a733" stroke="#d9731c" stroke-width="5"/><path d="M-40 14 C-30 -16 30 -16 40 14" stroke="#ffd487" stroke-width="10" fill="none"/></g>' for x, y, a in ((390, 330, -18), (552, 326, 16), (470, 348, 0)))
    tin(wrap('t_peach', f"""<rect x="280" y="0" width="384" height="400" fill="#1f7a3c"/><path d="M322 30H622V112H322Z" fill="#d1202a" stroke="#f8e27a" stroke-width="8" rx="20"/>{T(472, 96, 64, 'Playfair Display', 900, '#fff')('Del Monte')}{T(472, 194, 76, 'Lobster', 400, '#ffe27a')('Peach')}{T(472, 262, 72, 'Lobster', 400, '#ffe27a')('Slices')}{P}{panel(730)}""", '#17602e'))
@thing('sb-tin-toms', set='sandybay', tex=128, tris=90, ao=0.5)
def _():
    P = ''.join(f'<g transform="translate({x} {y})"><circle r="52" fill="#d92818" stroke="#8d1009" stroke-width="5"/><path d="M-34 -38 L0 -28 L34 -40 L14 -20 L20 4 L0 -14 L-20 4 L-14 -20Z" fill="#3b8a2c"/><circle cx="-20" cy="6" r="10" fill="#ff8a70"/></g>' for x, y in ((374, 322), (570, 322), (472, 338)))
    tin(wrap('t_toms', f"""<rect x="280" y="0" width="384" height="400" fill="#fbf5e4"/><rect x="280" y="0" width="128" height="26" fill="#1c8a42"/><rect x="408" width="128" height="26" fill="#fff"/><rect x="536" width="128" height="26" fill="#ce2b37"/>{T(472, 104, 70, 'Playfair Display', 900, '#1a5a2c')('Napolina')}{T(472, 180, 62, 'Oswald', 700, '#c11d16')('CHOPPED')}{T(472, 248, 62, 'Oswald', 700, '#c11d16')('TOMATOES')}{P}{panel(730)}""", '#c8221a'))
@thing('sb-tin-corn', set='sandybay', tex=128, tris=90, ao=0.5)
def _():
    B = ''.join(f'<rect x="{430 + (i % 4) * 23}" y="{204 + (i // 4) * 25}" width="20" height="22" rx="8" fill="{["#ffd21f", "#ffdf52", "#f7bd12"][i % 3]}" stroke="#c98a07" stroke-width="2"/>' for i in range(28))
    tin(wrap('t_corn', f"""<rect x="280" y="0" width="384" height="400" fill="#136b39"/><ellipse cx="472" cy="78" rx="180" ry="58" fill="#fff"/>{T(472, 98, 56, 'Fredoka', 700, '#136b39')('Green Giant')}<path d="M424 390 C330 330 340 230 400 200 C396 280 420 340 470 392Z M520 390 C614 330 604 230 544 200 C548 280 524 340 474 392Z" fill="#6cc04a"/>{B}<rect x="300" y="142" width="344" height="54" rx="8" fill="#ffd21f"/>{T(472, 188, 50, 'Archivo Black', 400, '#0c4a26')('SWEETCORN')}{panel(730)}""", '#0e5a2e'))
@thing('sb-tin-tuna', set='sandybay', tex=96, tris=80, ao=0.5)
def _():
    tin(svg('t_tuna', 944, 150, f"""<rect width="944" height="150" fill="#123a7a"/><rect x="250" width="444" height="150" fill="#1d58ad"/>{T(472, 66, 54, 'Oswald', 700, '#ffd94a')('JOHN WEST')}{T(472, 128, 52, 'Archivo Black', 400, '#fff')('TUNA CHUNKS')}"""), 0.042, 0.04)


# ================================================================== PACKETS
def side(name, bg, fg='#ffffff', ink='#333'):
    return svg('side_' + name, 300, 600, f'<rect width="300" height="600" fill="{bg}"/><rect x="26" y="60" width="248" height="300" rx="10" fill="{fg}" opacity=".93"/>' + ''.join(f'<path d="M46 {96 + i * 32}H{170 + (i * 37) % 80}" stroke="{ink}" stroke-width="9" opacity=".75"/>' for i in range(8)) + f'<rect x="60" y="420" width="180" height="110" fill="#fff"/>' + ''.join(f'<rect x="{72 + i * 11}" y="430" width="{4 + (i * 5) % 5}" height="90" fill="#111"/>' for i in range(14)))
def carton(art, sz, sd, top, gloss=0.35, open_=False):
    """a card box: its picture on the front, small print down its sides, a tucked-in flap on top"""
    w, d, h = sz; fr = lab(art, gloss); s = lab(sd, gloss, 0.7); t = mat('top' + top, make=lambda n: dict(col=n.mix(top, '#3a2c1c', n.mul(n.map(n.math('ABSOLUTE', n.xyz()[1]), 0.0, 0.0012, 1, 0), 0.6)), gloss=gloss, bump=n.bump(n.map(n.math('ABSOLUTE', n.xyz()[1]), 0, 0.001), 0.0004)), texel=0.6)
    b = box('b', (w, d, h), [fr, s, t], (0, 0, h / 2), r=0.0012, seg=2, lo=0)
    q = box('b_l', (w, d, h), [fr, s, t], (0, 0, h / 2)); light(b, q); pick = lambda n, c: 2 if abs(n.z) > 0.7 else 1 if abs(n.x) > 0.7 or n.y > 0 else 0
    faces(b, pick); warp(b, lambda P: P + np.c_[np.zeros(len(P)), noise(P, 0.09, 3, 2) * 0.0008, np.zeros(len(P))]); noback(b); return b
def front(name, w, h, body, bg): return svg(name, w, h, f'<rect width="{w}" height="{h}" fill="{bg}"/>' + body)
def flake(x, y, r, a, c='#f0a83a', e='#b86a14'): return f'<path d="M{-r} 0 C{-r} {-r * .7} {-r * .2} {-r} {r * .4} {-r * .7} C{r * 1.1} {-r * .4} {r} {r * .5} {r * .4} {r * .7} C{-r * .3} {r} {-r * .9} {r * .6} {-r} 0Z" fill="{c}" stroke="{e}" stroke-width="4" transform="translate({x} {y}) rotate({a})"/>'

@thing('sb-cornflakes', set='sandybay', tex=192, tris=14, ao=0.4)
def _():
    F = ''.join(flake(110 + (i * 83) % 380, 560 + (i * 47) % 150, 34 + i % 3 * 6, i * 67, ['#f2ae3e', '#e79a2b', '#f7c15a'][i % 3]) for i in range(24))
    carton(front('c_corn', 600, 880, f"""<path d="M0 0H600V120 Q300 200 0 120Z" fill="#0d7d45"/>{T(300, 108, 104, 'Kaushan Script', 400, '#d3121f', extra='stroke="#fff" stroke-width="12" paint-order="stroke"')("Kellogg's")}{T(300, 300, 150, 'Archivo Black', 400, '#0d7d45')('CORN')}{T(300, 424, 134, 'Archivo Black', 400, '#0d7d45')('FLAKES')}
<path d="M34 640 C60 850 540 850 566 640Z" fill="#f7f9fb" stroke="#c4d2dc" stroke-width="8"/><ellipse cx="300" cy="636" rx="268" ry="96" fill="#fff" stroke="#c4d2dc" stroke-width="8"/>{F}<g transform="translate(494 494) scale(1.1)"><path d="M-40 60 C-60 0 -30 -50 10 -44 C40 -40 50 0 30 60Z" fill="#1c9a4c"/><path d="M-24 -40 C-34 -78 -8 -70 -6 -52 C0 -86 20 -78 16 -50 C34 -76 44 -56 30 -38Z" fill="#d9141f"/><path d="M-36 -8 L-66 6 L-34 14Z" fill="#f6b91f"/><circle cx="-14" cy="-14" r="7" fill="#111"/></g>""", '#fbfaf4'), (0.19, 0.06, 0.28), side('corn', '#0d7d45'), '#0d7d45')
@thing('sb-weetabix', set='sandybay', tex=128, tris=14, ao=0.4)
def _():
    B = lambda x, y, a: f'<g transform="translate({x} {y}) rotate({a})"><rect x="-120" y="-52" width="240" height="104" rx="42" fill="#c98a3f" stroke="#8a5417" stroke-width="8"/>' + ''.join(f'<path d="M{-100 + i * 26} {-34 + (i * 17) % 30} q12 {20 + i % 3 * 8} 6 40" stroke="#8a5417" stroke-width="6" fill="none"/>' for i in range(8)) + '</g>'
    carton(front('c_weet', 760, 760, f"""<path d="M0 210 H760 V330 H0Z" fill="#1b4fa8" opacity=".0"/><path d="M0 90 Q380 20 760 90 V300 Q380 230 0 300Z" fill="#17469b"/>{T(380, 232, 158, 'Fredoka', 700, '#fff')('Weetabix')}<ellipse cx="380" cy="600" rx="330" ry="130" fill="#fff" stroke="#d8dfe8" stroke-width="10"/>{B(270, 570, -10)}{B(480, 590, 12)}{T(380, 380, 52, 'Oswald', 700, '#17469b')('WHOLEGRAIN WHEAT')}""", '#f7d21d'), (0.17, 0.10, 0.17), side('weet', '#f7d21d'), '#f0c810')
@thing('sb-porridge', set='sandybay', tex=128, tris=14, ao=0.4)
def _():
    carton(front('c_oat', 560, 860, f"""<rect width="560" height="300" fill="#16498f"/><circle cx="280" cy="170" r="128" fill="#f7efe0" stroke="#d8b25a" stroke-width="10"/><g transform="translate(280 178)"><path d="M-62 -8 C-70 -70 70 -70 62 -8 C74 50 -74 50 -62 -8" fill="#fff"/><circle r="44" fill="#f2c39a" cy="4"/><path d="M-84 -34 H84 L58 -48 L50 -84 H-50 L-58 -48Z" fill="#1c1c22"/><path d="M-14 24 q14 10 28 0" stroke="#a04c30" stroke-width="6" fill="none"/><circle cx="-16" cy="0" r="5"/><circle cx="16" cy="0" r="5"/></g>{T(280, 390, 100, 'Playfair Display', 900, '#c3161c')('Quaker')}{T(280, 498, 84, 'Oswald', 700, '#16498f')('PORRIDGE')}{T(280, 590, 84, 'Oswald', 700, '#16498f')('OATS')}
<path d="M70 690 C90 850 470 850 490 690Z" fill="#fff" stroke="#c9b48a" stroke-width="8"/><ellipse cx="280" cy="690" rx="210" ry="52" fill="#f0dfb8" stroke="#c9b48a" stroke-width="8"/><circle cx="240" cy="680" r="20" fill="#7a2350"/><circle cx="290" cy="696" r="20" fill="#93285f"/><circle cx="330" cy="676" r="18" fill="#7a2350"/>""", '#f4ead0'), (0.145, 0.08, 0.225), side('oat', '#16498f'), '#16498f')
@thing('sb-teabags', set='sandybay', tex=128, tris=14, ao=0.4)
def _():
    carton(front('c_tea', 800, 560, f"""<path d="M0 0H800V190 Q400 300 0 190Z" fill="#c9181e"/>{T(400, 176, 190, 'Archivo Black', 400, '#fff')('PG tips')}<g transform="translate(400 392)"><path d="M-120 -40H100V40C100 120 -120 120 -120 40Z" fill="#fff" stroke="#9fb59f" stroke-width="8"/><path d="M100 -20 C170 -30 170 70 92 64" fill="none" stroke="#fff" stroke-width="22"/><ellipse cx="-10" cy="-40" rx="110" ry="26" fill="#9a4a16"/><path d="M-50 -80 q20 -20 0 -44 M0 -80 q20 -20 0 -44 M50 -80 q20 -20 0 -44" stroke="#fff" stroke-width="9" fill="none"/></g>{T(110, 420, 90, 'Oswald', 700, '#ffe37a')('240')}{T(110, 480, 44, 'Oswald', 700, '#fff')('TEA BAGS')}<path d="M620 330 q60 -70 130 -40 q-20 80 -130 40" fill="#9bd257"/><path d="M640 460 q50 -60 110 -34 q-16 70 -110 34" fill="#7fc03e"/>""", '#137a3c'), (0.2, 0.11, 0.14), side('tea', '#137a3c'), '#0f6431')
@thing('sb-stuffing', set='sandybay', tex=128, tris=14, ao=0.4)
def _():
    S_ = ''.join(f'<circle cx="{110 + (i * 97) % 400}" cy="{520 + (i * 43) % 90}" r="46" fill="{["#a8712f", "#94611f", "#b98440"][i % 3]}" stroke="#5e3b10" stroke-width="5"/>' for i in range(11)) + ''.join(f'<circle cx="{90 + (i * 71) % 430}" cy="{500 + (i * 29) % 120}" r="7" fill="#4c7a2a"/>' for i in range(36))
    carton(front('c_paxo', 620, 700, f"""<ellipse cx="310" cy="136" rx="252" ry="98" fill="#fff"/><ellipse cx="310" cy="136" rx="236" ry="84" fill="#0e4c94"/>{T(310, 182, 130, 'Archivo Black', 400, '#fff')('PAXO')}{T(310, 320, 84, 'Playfair Display', 900, '#ffe37a')('Sage &amp; Onion')}{T(310, 408, 82, 'Oswald', 700, '#fff')('STUFFING')}{S_}""", '#d01f26'), (0.125, 0.05, 0.14), side('paxo', '#d01f26'), '#b0161d')
@thing('sb-oxo', set='sandybay', tex=96, tris=14, ao=0.4)
def _():
    carton(front('c_oxo', 640, 400, f"""{T(320, 272, 300, 'Archivo Black', 400, '#fff', extra='textLength="540" lengthAdjust="spacingAndGlyphs"')('OXO')}{T(320, 356, 58, 'Oswald', 700, '#ffd94a')('12 BEEF STOCK CUBES')}""", '#c8141b'), (0.115, 0.04, 0.07), side('oxo', '#c8141b'), '#a90f15')

@thing('sb-gravy', set='sandybay', tex=128, tris=90, ao=0.5)
def _():      # (a round card tub with a plastic lid)
    r, h = 0.044, 0.135; L = lab(svg('c_bisto', 1100, 520, f"""<rect width="1100" height="520" fill="#a81e1c"/><rect x="330" width="440" height="520" fill="#c4231f"/><path d="M330 60 Q550 10 770 60 V190 Q550 240 330 190Z" fill="#ffd23a"/>{T(550, 178, 158, 'Lobster', 400, '#a01513')('Bisto')}{T(550, 270, 66, 'Oswald', 700, '#fff')('GRAVY GRANULES')}<path d="M380 380 C400 330 640 330 700 350 L760 336 L720 396 C690 470 420 480 380 380Z" fill="#fff" stroke="#6b2412" stroke-width="7"/><path d="M400 376 C430 350 640 346 690 366 C660 400 430 404 400 376Z" fill="#5a2a10"/><path d="M752 344 C780 380 772 440 762 480 L744 480 C752 440 740 390 728 370Z" fill="#6b3414"/>{panel(860)}"""), 0.35)
    lid = fl('#8f1513', 0.45); hi = [(0, 0), (r - 0.001, 0), (r, 0.001), (r, h - 0.016), (r + 0.0014, h - 0.0155), (r + 0.0016, h - 0.002), (r, h), (r - 0.003, h), (r - 0.004, h - 0.0025), (0, h - 0.0025)]
    noback(turn('tub', hi, [(r, 0), (r, h - 0.016), (r + 0.0014, h - 0.0155), (r + 0.0014, h), (0, h - 0.001)], [L, lid], 80, 14, [0, 0, 0, 1, 1, 1, 1, 1, 1]), 0.8)
@thing('sb-coffee-jar', set='sandybay', tex=128, tris=110, ao=0.5)
def _():      # (a glass jar of instant, full of brown granules)
    L = lab(svg('c_nes', 1000, 300, f"""<rect width="1000" height="300" fill="#c31c1f"/>{T(500, 130, 100, 'Montserrat', 900, '#fff')('NESCAFÉ')}{T(500, 216, 66, 'Playfair Display', 900, '#f5d27a')('Original')}<path d="M330 262H670" stroke="#f5d27a" stroke-width="10"/>"""), 0.4)
    gr = mat('gran', make=lambda n: dict(col=n.ramp(n.voronoi(0.0032), [(0.0, '#5a3417'), (0.35, '#3d210d'), (0.7, '#1c0d05')]), gloss=0.75, bump=n.bump(n.voronoi(0.0032), 0.0006))); lid = fl('#a81316', 0.5); r = 0.041
    hi = curve([(0, 0.001), (r - 0.006, 0.0), (r - 0.001, 0.006), (r, 0.03)], 3) + [(r, 0.031), (r + 0.0006, 0.0315), (r + 0.0006, 0.09), (r, 0.0905)] + curve([(r, 0.1), (r - 0.004, 0.118), (r - 0.008, 0.124)], 3) + [(r - 0.006, 0.125), (r - 0.0055, 0.143), (r - 0.007, 0.145), (0, 0.145)]
    n_ = len(hi) - 1; M = [0] * n_
    for i in range(n_):
        z = (hi[i][1] + hi[i + 1][1]) / 2; M[i] = 1 if 0.0316 < z < 0.0899 else 2 if z > 0.1245 else 0
    # (its label's own uv: only up the label)
    o = turn('jar', hi, [(r - 0.005, 0), (r, 0.01), (r, 0.1), (r - 0.007, 0.124), (r - 0.0055, 0.125), (r - 0.006, 0.145), (0, 0.145)], [gr, mat('Lnes', make=lambda n: dict(col=n.img(svg('c_nes', 1000, 300, ''), None)[0]) if False else dict(col='#c31c1f')), lid], 80, 14, M); uv = o.data.uv_layers['src'].data
    for l in uv: l.uv[1] = (l.uv[1] * 0.145 - 0.0315) / 0.0585
    o.data.materials[1] = L; lows(o).data.materials[1] = L; noback(o, 0.8)
    onto(*[box(f'rb{i}', (0.0016, 0.0012, 0.017), lid, (math.sin(a) * (r - 0.0052), -math.cos(a) * (r - 0.0052), 0.1345), (0, 0, math.degrees(a)), r=0.0004, seg=1) for i in range(36) for a in [i / 36 * TAU]])
def paperbag(art, sz, sd, col, seed=1):
    """a paper bag of flour or sugar: its corners soft, its top folded over and stuck down, creases in it"""
    w, d, h = sz; bmp = lambda n: n.bump(n.add(n.noise(0.025, 5, 0.6), n.mul(n.map(n.math('ABSOLUTE', n.add(n.noise(0.035, 2), -0.5)), 0, 0.03, 1, 0), 0.6)), 0.0011)
    A = lab(art, 0.12, 1.5, bmp); Sd = lab(sd, 0.12, 0.6, bmp); K = mat('kraft' + col, make=lambda n: dict(col=n.mix(col, '#7a6a50', n.map(n.noise(0.02, 4), 0.5, 0.8, 0, 0.35)), gloss=0.1, bump=bmp(n)))
    def shape(P):
        Q = P.copy(); t = np.clip((P[:, 2] / h - 0.86) / 0.14, 0, 1); Q[:, 1] *= 1 - 0.18 * t; Q[:, 0] *= 1 - 0.03 * t; b = np.sin(np.clip(P[:, 2] / h, 0, 1) * np.pi) * 0.004; Q[:, 1] += np.sign(P[:, 1]) * b * (1 - (P[:, 0] / w * 2) ** 2); Q[:, 0] += np.sign(P[:, 0]) * b * 0.5 * (1 - (P[:, 1] / d * 2) ** 2); return Q
    b = box('bag', (w, d, h), [A, Sd, K], (0, 0, h / 2), r=0.006, seg=3, lo=0)
    m = bmesh.new(); m.from_mesh(b.data); bmesh.ops.subdivide_edges(m, edges=m.edges[:], cuts=6, use_grid_fill=True); m.to_mesh(b.data); m.free()
    q = box('bag_l', (w, d, h), [A, Sd, K], (0, 0, h / 2), r=0.006, seg=1); light(b, q); warp(b, shape); puff(b, lambda P, N_: noise(P, 0.045, seed, 3) * 0.0022)
    faces(b, lambda n, c: 2 if abs(n.z) > 0.7 else 1 if abs(n.x) > 0.7 or n.y > 0.3 else 0); noback(b, 0.9)
    f = box('fold', (w * 0.94, d * 0.52, 0.006), K, (0, -d * 0.05, h + 0.002), (3, 0, 0), r=0.002, seg=2, lo=0); nobot(f); same(onto(box('stk', (w * 0.3, d * 0.26, 0.0006), fl('#f3efe4', 0.2), (0, -d * 0.18, h + 0.0062), (3, 0, 0))) and f)
@thing('sb-flour', set='sandybay', tex=192, cage=0.012, tris=60, ao=0.5)
def _():
    paperbag(front('c_flour', 600, 860, f"""<rect y="60" width="600" height="180" fill="#c3202a"/>{T(300, 184, 88, 'Playfair Display', 900, '#fff')("McDougalls")}{T(300, 370, 120, 'Archivo Black', 400, '#1b3f7c')('PLAIN')}{T(300, 500, 124, 'Archivo Black', 400, '#1b3f7c')('FLOUR')}<path d="M300 800 C296 720 296 650 300 570" stroke="#c89a2c" stroke-width="10" fill="none"/>{''.join(f'<ellipse cx="{300 + s * 30}" cy="{600 + i * 34}" rx="13" ry="28" fill="#e2b23c" transform="rotate({s * 28} {300 + s * 30} {600 + i * 34})"/>' for i in range(5) for s in (-1, 1))}{T(300, 846, 48, 'Oswald', 700, '#1b3f7c')('1.5kg')}""", '#f6f1e6'), (0.12, 0.08, 0.175), side('flour', '#f6f1e6', '#e6eefa'), '#efe9da')
@thing('sb-sugar', set='sandybay', tex=192, cage=0.012, tris=60, ao=0.5)
def _():
    paperbag(front('c_sugar', 600, 860, f"""<rect y="40" width="600" height="230" fill="#0f5bab"/>{T(300, 185, 96, 'Playfair Display', 900, '#fff')('Tate &amp; Lyle')}{T(300, 385, 88, 'Oswald', 700, '#0f5bab')('GRANULATED')}{T(300, 530, 138, 'Archivo Black', 400, '#0f5bab')('SUGAR')}<path d="M150 760 L230 600 H370 L450 760Z" fill="#fff" stroke="#0f5bab" stroke-width="9"/><path d="M190 690 L236 610 H364 L410 690 Q300 650 190 690Z" fill="#cfe3f7"/>{T(300, 842, 56, 'Oswald', 700, '#0f5bab')('1kg')}""", '#fbfbf7'), (0.105, 0.07, 0.15), side('sugar', '#0f5bab'), '#f3f3ee', 4)
@thing('sb-custard', set='sandybay', tex=128, tris=90, ao=0.5)
def _():
    r, h = 0.042, 0.125; L = lab(svg('c_birds', 1060, 500, f"""<rect width="1060" height="500" fill="#1d4fa0"/><path d="M300 0H760V500H300Z" fill="#d6212b"/><path d="M300 0H530L300 230Z M760 0H530L760 230Z" fill="#f7cf2e"/><path d="M300 250 L530 60 L760 250 L530 440Z" fill="#fff"/>{T(530, 232, 104, 'Playfair Display', 900, '#1d4fa0')("Bird's")}{T(530, 316, 64, 'Oswald', 700, '#d6212b')('CUSTARD')}{T(530, 480, 50, 'Oswald', 700, '#fff')('THE ORIGINAL')}{panel(830)}"""), 0.4); st = steel('#d9c48a')
    noback(turn('cus', [(0, 0), (r, 0), (r + 0.001, 0.001), (r, 0.003), (r, h - 0.014), (r + 0.0012, h - 0.0135), (r + 0.0012, h - 0.001), (r - 0.001, h), (r - 0.003, h - 0.002), (0, h - 0.002)], [(r, 0), (r, h - 0.014), (r + 0.001, h - 0.0135), (r + 0.001, h), (0, h - 0.001)], [L, st], 80, 14, [1, 1, 1, 0, 1, 1, 1, 1, 1]), 0.8)
@thing('sb-syrup', set='sandybay', tex=128, tris=90, ao=0.5)
def _():
    r, h = 0.036, 0.088; L = lab(svg('c_syrup', 900, 340, f"""<rect width="900" height="340" fill="#1d6b3f"/><path d="M270 0H630V340H270Z" fill="#256f42"/><path d="M290 24 H610 V100 Q450 130 290 100Z" fill="#d9ae3c"/>{T(450, 92, 74, 'Playfair Display', 900, '#17492a')("LYLE'S")}<ellipse cx="450" cy="196" rx="130" ry="66" fill="#d9ae3c"/><path d="M350 216 C360 150 470 160 520 176 C560 170 560 210 530 222 C480 236 380 236 350 216Z" fill="#8a5a14"/>{T(450, 322, 58, 'Oswald', 700, '#f0cf6a')('GOLDEN SYRUP')}"""), 0.45); g = steel('#d8b04a', 0.8)
    noback(turn('syr', [(0, 0), (r, 0), (r + 0.0008, 0.001), (r, 0.003), (r, h - 0.005), (r + 0.001, h - 0.003), (r, h - 0.001), (r - 0.004, h - 0.001), (r - 0.005, h - 0.004), (r - 0.007, h - 0.004), (r - 0.0075, h + 0.002), (r - 0.01, h + 0.003), (r - 0.012, h), (0, h)], [(r, 0), (r, h), (r - 0.0065, h - 0.003), (r - 0.008, h + 0.003), (0, h + 0.001)], [L, g], 72, 14, [1, 1, 1, 0] + [1] * 9), 0.8)
@thing('sb-sauce', set='sandybay', tex=96, tris=110, ao=0.5)
def _():      # (brown sauce in its square-shouldered bottle)
    gl = fl('#3a170c', 0.85); L = lab(svg('c_hp', 1000, 500, f"""<rect width="1000" height="500" fill="#20489a"/><rect x="330" width="340" height="500" fill="#2450a8"/><path d="M360 40H640V200H360Z" fill="#fff"/>{T(500, 184, 170, 'Archivo Black', 400, '#20489a')('HP')}{T(500, 290, 74, 'Playfair Display', 900, '#fff')('SAUCE')}<g fill="#f0cf6a"><rect x="380" y="380" width="240" height="70"/><rect x="560" y="320" width="34" height="130"/><path d="M556 320 L577 280 L598 320Z"/><path d="M390 380 L402 350 L414 380Z M440 380 L452 350 L464 380Z M500 380 L512 350 L524 380Z"/></g>"""), 0.4); lid = fl('#23407e', 0.5); r = 0.031
    hi = curve([(0, 0.001), (r - 0.004, 0), (r, 0.005), (r, 0.025)], 3) + [(r + 0.0005, 0.026), (r + 0.0005, 0.105)] + curve([(r, 0.106), (r - 0.002, 0.125), (0.0135, 0.155), (0.0125, 0.172)], 5) + [(0.0155, 0.173), (0.0155, 0.197), (0.014, 0.199), (0, 0.199)]; M = [1 if 0.0261 < (hi[i][1] + hi[i + 1][1]) / 2 < 0.1049 else 2 if hi[i + 1][1] > 0.1729 else 0 for i in range(len(hi) - 1)]
    o = turn('hp', hi, [(r - 0.003, 0), (r, 0.006), (r, 0.115), (0.0145, 0.153), (0.0125, 0.172), (0.0155, 0.173), (0.0155, 0.198), (0, 0.199)], [gl, L, lid], 64, 12, M)
    for l in o.data.uv_layers['src'].data: l.uv[1] = (l.uv[1] * 0.199 - 0.026) / 0.079
    noback(o, 0.8)
@thing('sb-jam', set='sandybay', tex=96, tris=100, ao=0.5)
def _():      # (a jar of strawberry jam with a gingham lid)
    r = 0.034; jm = mat('jam', make=lambda n: dict(col=n.ramp(n.noise(0.012, 4), [(0.35, '#7a0c14'), (0.55, '#a5141c'), (0.72, '#c5333a')]), gloss=0.85)); g = 3; ging = mat('ging', make=lambda n: (lambda x, y, z: dict(col=n.mix('#f8f4ee', '#c4202a', n.mul(n.add(n.map(n.math('PINGPONG', n.mul(x, 170), 1.0), 0.48, 0.52, 0, 1), n.map(n.math('PINGPONG', n.mul(y, 170), 1.0), 0.48, 0.52, 0, 1)), 0.5)), gloss=0.35))(*n.xyz()))
    L = lab(svg('c_jam', 850, 300, f"""<rect width="850" height="300" fill="#f7f0de"/><rect x="230" y="14" width="390" height="272" rx="20" fill="#fdfaf0" stroke="#c4202a" stroke-width="8"/>{T(425, 92, 60, 'Dancing Script', 700, '#c4202a')('Bonne Maman')}{T(425, 160, 54, 'Oswald', 700, '#5a1a1c')('STRAWBERRY')}<g transform="translate(425 226)"><path d="M-34 -28 H34 C44 10 14 46 0 52 C-14 46 -44 10 -34 -28Z" fill="#d1232c"/><path d="M-36 -30 L0 -20 L36 -30 L14 -44 L0 -34 L-14 -44Z" fill="#3b8a2c"/></g>"""), 0.2)
    hi = curve([(0, 0), (r - 0.004, 0), (r, 0.005), (r, 0.016)], 3) + [(r + 0.0004, 0.0165), (r + 0.0004, 0.068)] + curve([(r, 0.0685), (r - 0.002, 0.078), (r - 0.0045, 0.082)], 3) + [(r - 0.001, 0.083), (r - 0.0005, 0.097), (r - 0.003, 0.099), (0, 0.099)]; M = [1 if 0.0166 < (hi[i][1] + hi[i + 1][1]) / 2 < 0.0679 else 2 if hi[i + 1][1] > 0.0829 else 0 for i in range(len(hi) - 1)]
    o = turn('jam', hi, [(r - 0.003, 0), (r, 0.006), (r, 0.074), (r - 0.003, 0.082), (r - 0.0006, 0.083), (r - 0.001, 0.098), (0, 0.099)], [jm, L, ging], 64, 12, M)
    for l in o.data.uv_layers['src'].data: l.uv[1] = (l.uv[1] * 0.099 - 0.0165) / 0.0515
    noback(o, 0.8)
@thing('sb-digestives', set='sandybay', tex=96, tris=60, ao=0.5, view=(25, 30))
def _():      # (lying down along x: a tube of biscuits, its ends crimped)
    r, l = 0.034, 0.2; L = lab(svg('c_dig', 900, 480, f"""<rect width="900" height="480" fill="#c3161d"/><rect y="150" width="900" height="180" fill="#c3161d"/><path d="M30 130H870V350H30Z" fill="#d81f27"/>{T(330, 232, 92, 'Lobster', 400, '#fff')("McVitie's")}{T(330, 318, 82, 'Fredoka', 700, '#ffd23a')('Digestives')}<g transform="translate(730 240)"><circle r="92" fill="#d79a4c" stroke="#a8702a" stroke-width="8"/>{''.join(f'<circle cx="{math.cos(i * 1.05) * 58:.0f}" cy="{math.sin(i * 1.05) * 58:.0f}" r="6" fill="#8a5a20"/>' for i in range(6))}<circle r="7" fill="#8a5a20"/></g>"""), 0.5, 1.4, lambda n: n.bump(n.wave(0.0068, 'X'), 0.0007))
    def tub(n, k, nm):
        X = np.linspace(-l / 2, l / 2, k + 1); rr = r * np.clip(np.minimum((X + l / 2), (l / 2 - X)) / 0.004 + (0.86 if k > 1 else 1), 0, 1); V, F, U = [], [], []
        for x, q in zip(X, rr): V += [(x, math.sin(i / n * TAU) * q, r + math.cos(i / n * TAU) * q) for i in range(n)]
        for a in range(k):
            for i in range(n): j = (i + 1) % n; F.append((a * n + j, a * n + i, (a + 1) * n + i, (a + 1) * n + j)); v0 = ((i / n - 48 / 56) * 2 + 0.5) % 1; v1 = v0 + 2 / n; U += [(a / k, v1), (a / k, v0), ((a + 1) / k, v0), ((a + 1) / k, v1)]
        F += [tuple(range(n)), tuple(range(k * n, k * n + n))[::-1]]; U += [(0.01, 0.01)] * (2 * n); return mesh(nm, V, F, L, 50, U)
    o = tub(56, 60, 'dg'); q = tub(12, 1, 'dg_lo'); light(o, q); nobot(o)
    for q in (o, lows(o)): base._outward(q)
    for s in (-1, 1): onto(cyl('cr%d' % s, 0.026, 0.02, 0.002, fl('#e9e4d8', 0.5), (s * (l / 2 - 0.0005), 0, r), (0, 90 * s, 0), seg=40))


# ================================================================== CROCKERY AND PANS
def china(col='#f6f5f0', gloss=0.8, dirt='#d9d6cc'): return mat('china' + col, make=lambda n: dict(col=n.mix(col, dirt, n.map(n.noise(0.04, 3), 0.5, 0.8, 0, 0.35)), gloss=gloss))
def banded(name, r, bands, base_='#f6f5f0', gloss=0.8):
    """glaze with rings painted on it: bands = [(how far out from, to, colour)]"""
    def mk(n):
        x, y, z = n.xyz(); d = n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))); c = base_
        for a, b, q in bands: c = n.mix(c, q, n.mul(n.map(d, a - 0.0004, a + 0.0004), n.map(d, b - 0.0004, b + 0.0004, 1, 0)))
        return dict(col=c, gloss=gloss)
    return mat(name, make=mk)
def plate(name, r, z, m, n=72):
    P = [(0, 0.0015), (r * 0.56, 0.0015), (r * 0.58, 0), (r * 0.62, 0.0005), (r * 0.66, 0.003), (r * 0.97, 0.0145), (r, 0.017), (r * 0.985, 0.0183), (r * 0.95, 0.0168), (r * 0.68, 0.0062), (r * 0.6, 0.0042), (0, 0.004)]
    return place(lathe(name, P, m, n, None, 50), (0, 0, z))
@thing('sb-plates', set='sandybay', tex=128, tris=170, ao=0.8, view=(25, 28))
def _():      # (six dinner plates and four tea plates piled on them)
    a = banded('rimA', 0.125, [(0.112, 0.1205, '#6f8fae'), (0.108, 0.1095, '#6f8fae')]); b = banded('rimB', 0.09, [(0.0795, 0.0865, '#6f8fae'), (0.0755, 0.077, '#6f8fae')]); R = np.random.default_rng(4); L = []
    for i in range(6): L.append(place(plate(f'p{i}', 0.125, i * 0.0072, a), (R.uniform(-1, 1) * 0.0012, R.uniform(-1, 1) * 0.0012, 0)))
    for i in range(4): L.append(place(plate(f'q{i}', 0.09, 0.0405 + i * 0.0066, b), (R.uniform(-1, 1) * 0.0015 + 0.002, R.uniform(-1, 1) * 0.0015, 0)))
    pile('pile', L, lathe('pile_lo', [(0.07, 0.002), (0.085, 0.004), (0.124, 0.0165), (0.1245, 0.0525), (0.116, 0.05), (0.085, 0.045), (0.0895, 0.0565), (0.0895, 0.0785), (0.084, 0.0765), (0.058, 0.0655), (0, 0.0645)], a, 18, None, 50))
@thing('sb-bowls', set='sandybay', tex=96, tris=150, ao=0.8, view=(25, 28))
def _():
    L = []; c = mat('blue', make=lambda n: (lambda x, y, z: dict(col=n.mix('#f7f5ee', '#2f62a8', n.map(n.math('PINGPONG', n.mul(n.add(z, 0.001), 1 / 0.0115), 1.0), 0.42, 0.5, 0, 1)), gloss=0.8))(*n.xyz())); w = china()
    for i in range(4):
        r = 0.08; z = i * 0.0185; P = curve([(0.03, 0), (0.036, 0.0005), (0.037, 0.006), (0.058, 0.02), (0.075, 0.045), (r, 0.062)], 4); Q = curve([(r - 0.001, 0.0635), (r - 0.004, 0.062), (0.07, 0.044), (0.05, 0.02), (0.02, 0.009), (0, 0.008)], 4)
        L.append(place(lathe(f'b{i}', P + Q, [c, w], 72, None, 60, [0] * (len(P) - 1) + [1] * len(Q)), (0.0012 * (-1) ** i, 0, z)))
    pile('pile', L, lathe('pile_lo', [(0.034, 0), (0.06, 0.02), (0.0795, 0.058), (0.08, 0.118), (0.075, 0.115), (0.055, 0.08), (0.03, 0.065), (0, 0.0635)], c, 16, None, 60))
def mug(name, m, inside, at, ry, r=0.041, h=0.092, straight=True):
    P = [(0, 0.002), (r * 0.8, 0.002), (r * 0.82, 0), (r * 0.9, 0.001)] + curve([(r * 0.95, 0.005), (r, 0.02), (r, h * 0.6), (r, h - 0.002)], 3) + [(r - 0.001, h), (r - 0.0025, h), (r - 0.0036, h - 0.003), (r - 0.004, 0.012), (r * 0.7, 0.006), (0, 0.006)]; M = [0] * (len(P) - 7) + [1] * 6
    o = turn(name, P, [(r * 0.86, 0), (r, 0.012), (r, h), (r - 0.004, h - 0.001), (r - 0.006, 0.03), (0, 0.008)], [m, inside], 64, 12, M); nobot(o)
    H = tube(name + 'h', [(0, -r + 0.003, h * 0.82), (0, -r - 0.018, h * 0.84), (0, -r - 0.03, h * 0.62), (0, -r - 0.024, h * 0.34), (0, -r + 0.003, h * 0.2)], [0.0062, 0.0055, 0.005, 0.005, 0.006], m, 16, 5, 8, 1, flat=1.5)
    for q in (o, H): place(q, at, (0, 0, ry))
@thing('sb-mugs', set='sandybay', tex=128, tris=520, ao=0.6, view=(15, 20))
def _():      # (three: cream with a gold heart, red with white spots, teal with a white band; their handles turned every way)
    def heart(n):
        x, y, z = n.xyz(); uv = n.uv(); a, b, _ = n.xyz(uv); X = n.math('ABSOLUTE', n.mul(n.add(a, -0.5), 9.0)); Y = n.mul(n.add(b, -0.5), 3.4); d = n.add(n.mul(X, X), n.math('POWER', n.math('ABSOLUTE', n.add(Y, n.mul(n.math('SQRT', X), -0.8))), 2.0)); return dict(col=n.mix('#f3ecda', '#c79a35', n.map(d, 0.72, 0.8, 1, 0)), gloss=0.8)
    def spots(n):
        a, b, _ = n.xyz(n.uv()); k = 9.0; h = 3.2; row = n.math('FLOOR', n.mul(b, h)); X = n.add(n.math('FRACT', n.add(n.mul(a, k), n.mul(row, 0.5))), -0.5); Y = n.mul(n.add(n.math('FRACT', n.mul(b, h)), -0.5), 1.0); return dict(col=n.mix('#c1152a', '#faf6ee', n.map(n.math('SQRT', n.add(n.mul(X, X), n.mul(Y, Y))), 0.27, 0.31, 1, 0)), gloss=0.8)
    def band(n): a, b, _ = n.xyz(n.uv()); return dict(col=n.mix('#2f6d73', '#f3efe4', n.mul(n.map(b, 0.5, 0.51), n.map(b, 0.78, 0.79, 1, 0))), gloss=0.8)
    w = china('#f7f4ea'); mug('a', mat('heart', make=heart), w, (-0.094, 0.004, 0), 60); mug('b', mat('spots', make=spots), w, (0.0, -0.012, 0), 100, 0.043, 0.088); mug('c', mat('band', make=band), w, (0.095, 0.006, 0), 48)
    for q in ('a', 'c'): place(bpy.data.objects[q], (0, 0, 0))
@thing('sb-teapot', set='sandybay', tex=192, tris=520, ao=0.6, view=(10, 15))
def _():      # (a brown betty: round, glazed the colour of treacle)
    m = mat('betty', make=lambda n: dict(col=n.ramp(n.add(n.mul(n.map(n.xyz()[2], 0.0, 0.14, 0, 1, False), 0.6), n.mul(n.noise(0.03, 4), 0.4)), [(0.15, '#6a2f12'), (0.5, '#4a1d0a'), (0.85, '#30110a')]), gloss=0.92))
    P = curve([(0, 0.001), (0.04, 0), (0.046, 0.004), (0.07, 0.03), (0.077, 0.058), (0.068, 0.09), (0.046, 0.112), (0.04, 0.115)], 5); o = turn('pot', P + [(0.036, 0.115), (0, 0.113)], [(0.044, 0), (0.07, 0.03), (0.077, 0.058), (0.067, 0.091), (0.041, 0.115), (0, 0.115)], m, 80, 18); nobot(o)
    turn('lid', curve([(0.041, 0.115), (0.0425, 0.118), (0.036, 0.126), (0.018, 0.134), (0.008, 0.137), (0.006, 0.141), (0.011, 0.148), (0.0105, 0.154), (0.004, 0.158), (0, 0.158)], 4), [(0.042, 0.116), (0.018, 0.134), (0.007, 0.139), (0.0115, 0.149), (0.004, 0.158), (0, 0.158)], m, 64, 12)
    tube('spout', [(-0.062, 0, 0.04), (-0.088, 0, 0.056), (-0.104, 0, 0.088), (-0.125, 0, 0.112)], [0.021, 0.016, 0.011, 0.0085], m, 24, 8, 8, 2); tube('hand', [(0.05, 0, 0.1), (0.085, 0, 0.112), (0.112, 0, 0.09), (0.106, 0, 0.055), (0.07, 0, 0.036)], [0.008, 0.007, 0.0065, 0.0065, 0.0075], m, 16, 6, 8, 2)
@thing('sb-casserole', set='sandybay', tex=128, tris=420, ao=0.7, view=(20, 22))
def _():      # (cast iron, flame red enamel, cream inside its rim)
    red = mat('flame', make=lambda n: (lambda x, y, z: dict(col=n.ramp(n.map(z, 0.0, 0.1, 0, 1, False), [(0.0, '#8f1a10'), (0.5, '#c42a16'), (1.0, '#d63a1e')]), gloss=0.85, bump=n.bump(n.noise(0.01, 3), 0.0002)))(*n.xyz())); st = steel(); r = 0.115
    P = curve([(0, 0.001), (r - 0.018, 0), (r - 0.006, 0.006), (r - 0.001, 0.03), (r, 0.088)], 5) + [(r + 0.003, 0.089), (r + 0.003, 0.0925), (0, 0.0925)]; nobot(turn('pot', P, [(r - 0.012, 0), (r - 0.001, 0.02), (r + 0.001, 0.092), (0, 0.092)], red, 96, 22))
    turn('lid', [(r + 0.003, 0.0935), (r + 0.004, 0.097), (r + 0.001, 0.1)] + curve([(r - 0.006, 0.102), (0.08, 0.113), (0.04, 0.119), (0, 0.12)], 4), [(r + 0.003, 0.0925), (r + 0.002, 0.1), (0.075, 0.114), (0, 0.12)], red, 96, 22)
    for i, q in enumerate((0.05, 0.078, 0.1)): onto(torus(f'rg{i}', q, 0.0016, red, (0, 0, (0.1168, 0.1132, 0.1048)[i]), seg=80, side=8))
    turn('knob', curve([(0.009, 0.119), (0.0085, 0.128), (0.018, 0.134), (0.019, 0.139), (0.012, 0.143), (0, 0.1435)], 3), [(0.009, 0.119), (0.0085, 0.129), (0.0185, 0.136), (0.012, 0.143), (0, 0.1435)], st, 48, 10)
    for s in (-1, 1): tube('ear%d' % s, [(s * (r - 0.004), -0.034, 0.075), (s * (r + 0.02), -0.028, 0.078), (s * (r + 0.027), 0, 0.079), (s * (r + 0.02), 0.028, 0.078), (s * (r - 0.004), 0.034, 0.075)], 0.0068, red, 16, 6, 6, 1, flat=0.8)
@thing('sb-frypan', set='sandybay', tex=128, tris=330, ao=0.7, view=(20, 40))
def _():      # (black non-stick, its handle out along +x)
    k = mat('nonstick', make=lambda n: (lambda x, y, z: dict(col=n.mix('#232427', '#393b3f', n.map(n.math('SINE', n.mul(n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))), 2600)), 0.2, 1, 0, 0.45)), gloss=0.5, bump=n.bump(n.noise(0.002, 2), 0.0001)))(*n.xyz())); ex = fl('#1b1b1d', 0.45); r = 0.118
    M = [1, 1, 1, 1, 1, 0, 0, 0, 0]; P = [(0, 0.001), (0.085, 0), (0.092, 0.002), (r - 0.002, 0.04), (r, 0.041), (r - 0.0004, 0.0425), (r - 0.004, 0.041), (0.09, 0.0065), (0.086, 0.004), (0, 0.0038)]
    turn('pan', P, [(0.09, 0), (r, 0.041), (r - 0.004, 0.0415), (0.088, 0.005), (0, 0.004)], [k, ex], 96, 22, M); st = steel(); tube('neck', [(r - 0.006, 0, 0.034), (r + 0.02, 0, 0.04), (r + 0.045, 0, 0.046)], [0.0085, 0.007, 0.0065], st, 16, 6, 4, 1, flat=0.6)
    H = tube('grip', [(r + 0.04, 0, 0.045), (r + 0.075, 0, 0.052), (r + 0.13, 0, 0.056), (r + 0.17, 0, 0.055)], [0.0095, 0.0125, 0.0115, 0.0095], ex, 24, 8, 6, 1, flat=0.62); onto(torus('eye', 0.0045, 0.0014, st, (r + 0.16, 0, 0.0615), seg=24, side=8))
@thing('sb-saucepans', set='sandybay', tex=128, tris=360, ao=0.75, view=(-20, 26))
def _():      # (three steel saucepans, one inside another, clean and empty, their black handles fanned out; the glass lid on the top one)
    st = mat('spun', make=lambda n: dict(col=n.mix('#c6c9cb', '#a2a6a9', n.map(n.noise(0.012, 3, at=n.scale(n.obj(), (0.2, 0.2, 3))), 0.4, 0.7, 0, 0.7)), gloss=0.75, metal=True)); bk = fl('#1b1c1e', 0.45); gl = fl('#a9b9bd', 0.92); z0 = 0
    for i, (r, h, z, a) in enumerate(((0.1, 0.098, 0.0, -38), (0.086, 0.09, 0.043, -4), (0.072, 0.082, 0.083, 30))):
        turn(f'p{i}', curve([(0, 0.0), (r - 0.016, 0), (r - 0.005, 0.004), (r, 0.014)], 4) + [(r, h - 0.022), (r + 0.0008, h - 0.021), (r, h - 0.02), (r, h - 0.002), (r + 0.003, h), (r + 0.0015, h + 0.0012), (r - 0.002, h - 0.002), (r - 0.002, 0.03)], [(r - 0.013, 0), (r, 0.012), (r, h - 0.001), (r + 0.002, h + 0.001), (r - 0.002, h - 0.003), (r - 0.003, h - 0.045)], st, 80, 15)
        for q in [bpy.data.objects[f'p{i}'], LOW[f'p{i}']]: q.data.transform(Matrix.Translation((0, 0, z)))
        c, d = math.sin(math.radians(a)), -math.cos(math.radians(a)); P = lambda t, y: (c * t, d * t, z + y)
        tube(f'h{i}', [P(r - 0.002, h - 0.018), P(r + 0.03, h - 0.013), P(r + 0.055, h - 0.006)], [0.0075, 0.006, 0.0065], st, 14, 5, 6, 1, flat=0.55); tube(f'g{i}', [P(r + 0.05, h - 0.008), P(r + 0.075, h - 0.003), P(r + 0.13, h + 0.003), P(r + 0.16, h + 0.001)], [0.0085, 0.0105, 0.0105, 0.0075], bk, 18, 6, 6, 1, flat=0.65); onto(torus(f'e{i}', 0.0042, 0.0014, st, P(r + 0.152, h + 0.0062), seg=24, side=8))
    z = 0.083 + 0.082; turn('lid', [(0.0745, z + 0.001), (0.0755, z + 0.0035), (0.073, z + 0.0055)] + curve([(0.069, z + 0.006), (0.045, z + 0.0155), (0.02, z + 0.02), (0.012, z + 0.0205)], 4), [(0.0755, z + 0.001), (0.0735, z + 0.0055), (0.045, z + 0.0155), (0.011, z + 0.0205)], [st, gl], 72, 15, [0, 0, 0] + [1] * 12)
    turn('kn', curve([(0.009, z + 0.02), (0.0075, z + 0.028), (0.015, z + 0.034), (0.0155, z + 0.04), (0.009, z + 0.0435), (0, z + 0.044)], 3), [(0.009, z + 0.02), (0.0075, z + 0.029), (0.0155, z + 0.037), (0, z + 0.044)], bk, 40, 8)
@thing('sb-mixbowls', set='sandybay', tex=128, tris=330, ao=0.8, view=(20, 25))
def _():      # (cane-coloured mixing bowls, one inside another, white within, the diamonds pressed round them; a wooden spoon in the top one)
    def cane(n):
        a, b, _ = n.xyz(n.uv()); u = n.mul(a, 24); v = n.mul(b, 5.2); d1 = n.math('PINGPONG', n.add(u, v), 1.0); d2 = n.math('PINGPONG', n.add(u, n.mul(v, -1)), 1.0); e = n.math('MINIMUM', d1, d2); k = n.mul(n.map(b, 0.18, 0.2), n.map(b, 0.74, 0.76, 1, 0)); g = n.mul(n.map(e, 0.0, 0.16, 1, 0), k); return dict(col=n.mix('#c99a55', '#8f6228', n.mul(g, 0.85)), gloss=0.7, bump=n.bump(n.add(1.0, n.mul(g, -1)), 0.0016))
    c = mat('cane', make=cane); w = china('#f6f1e4')
    for i, (r, z) in enumerate(((0.12, 0), (0.104, 0.03), (0.089, 0.058))):
        h = r * 0.95; P = curve([(r * 0.5, 0), (r * 0.56, 0.004), (r * 0.78, h * 0.4), (r * 0.94, h * 0.78)], 5) + [(r * 0.99, h * 0.8), (r * 1.01, h * 0.86), (r, h * 0.98), (r * 0.985, h)]; Q = [(r * 0.95, h * 0.985), (r * 0.9, h * 0.75), (r * 0.7, h * 0.34), (r * 0.4, h * 0.09), (0, h * 0.06)]
        o = place(turn(f'b{i}', P + Q, [(r * 0.55, 0), (r * 0.8, h * 0.42), (r * 0.95, h * 0.79), (r * 1.005, h * 0.84), (r * 0.985, h)] + ([(r * 0.93, h * 0.9), (r * 0.7, h * 0.34), (0, h * 0.06)] if i == 2 else [(r * 0.9, h * 0.8)]), [c, w], 96, 18, [0] * (len(P) - 1) + [1] * 5), (0, 0, z)); nobot(o)
    wd = mat('spn', make=lambda n: dict(col=n.ramp(n.noise(0.008, 4, at=n.scale(n.obj(), (0.2, 1, 1))), [(0.3, '#b98a50'), (0.7, '#dcb57c')]), gloss=0.2)); tube('sp', [(-0.03, 0.0, 0.075), (0.02, -0.005, 0.118), (0.12, -0.012, 0.195)], [0.0052, 0.005, 0.0055], wd, 16, 6, 6, 1); ball('spb', 0.023, wd, (-0.045, 0.002, 0.066), (1.35, 0.95, 0.35), (0, -35, 0), 4, 2)
@thing('sb-tubs', set='sandybay', tex=128, tris=170, ao=0.7, view=(28, 24))
def _():      # (plastic tubs for leftovers, piled: clear-ish bodies, blue, green and red clip lids)
    for i, (w, d, h, z, c, a) in enumerate(((0.2, 0.14, 0.066, 0, '#2f74c0', 3), (0.17, 0.12, 0.055, 0.075, '#3f9a4a', -5), (0.125, 0.1, 0.05, 0.139, '#c8232c', 8))):
        b = mat('tub%d' % i, make=lambda n: dict(col=n.mix('#dfe7ea', '#c5d3da', n.map(n.xyz()[2], z, z + h)), gloss=0.7)); L = [box(f'b{i}', (w * 0.94, d * 0.94, h), b, (0, 0, h / 2), r=0.014, seg=4, taper=(1.05, 1.06)), box(f'l{i}', (w, d, 0.009), fl(c, 0.55), (0, 0, h + 0.003), r=0.003, seg=3)]
        nobot(L[0]); nobot(L[1]); L += [onto(box(f'in{i}', (w * 0.82, d * 0.76, 0.002), fl(c, 0.55), (0, 0, h + 0.0078), r=0.001, seg=2))] + [onto(box(f'c{i}{s}', (0.04, 0.003, 0.018), fl(c, 0.55), (0, s * d * 0.5, h - 0.002), r=0.001, seg=2)) for s in (-1, 1)]
        for q in L: place(q, (0.004 * (-1) ** i, 0.003 * i, z), (0, 0, a))
@thing('sb-tureen', set='sandybay', tex=192, tris=560, ao=0.7, view=(15, 15))
def _():      # (the best china: a lidded tureen with a gold line and a sprig of holly, its ladle in it)
    sprig = svg('c_sprig', 1200, 300, f"""<rect width="1200" height="300" fill="#f8f6ef"/><path d="M0 268H1200M0 30H1200" stroke="#c9a040" stroke-width="12"/>{''.join(f'<g transform="translate({x} 150)"><path d="M0 0 C-30 -50 -80 -50 -120 -20 L-96 -8 L-110 20 L-76 18 L-60 40 L-34 22Z" fill="#2c6a35"/><path d="M0 0 C30 -50 80 -50 120 -20 L96 -8 L110 20 L76 18 L60 40 L34 22Z" fill="#357a3f"/><circle cx="-10" cy="16" r="17" fill="#c8202a"/><circle cx="16" cy="14" r="17" fill="#d8303a"/><circle cx="2" cy="-10" r="17" fill="#c8202a"/></g>' for x in (150, 600, 1050))}"""); L = lab(sprig, 0.85, 1.4); w = china('#f8f6ef'); g = fl('#c9a040', 0.8, True)
    P = curve([(0.045, 0.012), (0.075, 0.03), (0.1, 0.06), (0.108, 0.088)], 5); o = turn('body', P, [(0.045, 0.012), (0.08, 0.034), (0.101, 0.06), (0.108, 0.088)], L, 96, 20); foot = turn('foot', [(0.055, 0), (0.056, 0.003), (0.045, 0.009), (0.045, 0.013)], [(0.056, 0), (0.044, 0.013)], w, 64, 14)
    turn('lid', [(0.112, 0.088), (0.113, 0.091), (0.11, 0.093)] + curve([(0.1, 0.097), (0.07, 0.118), (0.03, 0.128), (0.012, 0.13)], 4) + [(0.009, 0.134)] + curve([(0.008, 0.138), (0.015, 0.146), (0.012, 0.154), (0, 0.157)], 4), [(0.112, 0.088), (0.108, 0.095), (0.07, 0.118), (0.009, 0.131), (0.0155, 0.146), (0, 0.157)], w, 96, 20); onto(torus('gl', 0.106, 0.0013, g, (0, 0, 0.0955), seg=96, side=6), torus('gk', 0.0105, 0.001, g, (0, 0, 0.133), seg=32, side=6))
    for s in (-1, 1): tube('ear%d' % s, [(s * 0.1, 0, 0.076), (s * 0.128, 0, 0.09), (s * 0.136, 0, 0.074), (s * 0.12, 0, 0.056), (s * 0.095, 0, 0.055)], 0.0055, w, 12, 5, 6, 1)
@thing('sb-gravyboat', set='sandybay', tex=96, tris=420, ao=0.7, view=(15, 25))
def _():
    w = china('#f8f6ef')
    def boat(P):
        Q = P.copy(); x = P[:, 0]; z = P[:, 2]; k = np.clip((z - 0.03) / 0.045, 0, 1); Q[:, 0] = x * 1.75; f = np.clip(-x / 0.045, 0, 1) ** 2; Q[:, 0] -= f * k * 0.03; Q[:, 1] *= 1 - f * 0.55 * k; Q[:, 2] += k * (f * 0.02 + np.clip(x / 0.045, 0, 1) ** 2 * 0.008); return Q
    o = turn('boat', curve([(0.018, 0.014), (0.03, 0.022), (0.042, 0.045), (0.047, 0.07)], 5) + curve([(0.0455, 0.0705), (0.04, 0.046), (0.026, 0.025), (0, 0.021)], 5), [(0.018, 0.014), (0.034, 0.026), (0.043, 0.046), (0.047, 0.07), (0.0445, 0.0695), (0.036, 0.04), (0, 0.021)], w, 72, 18); warp(o, boat)
    q = turn('foot', [(0.0, 0.007), (0.03, 0.006), (0.052, 0.001), (0.056, 0.0), (0.062, 0.007), (0.056, 0.008), (0.05, 0.0062), (0.02, 0.0105), (0.017, 0.015)], [(0.053, 0), (0.062, 0.007), (0.05, 0.006), (0.017, 0.013)], w, 64, 16); place(q, scale=(1.55, 1.0, 1)); nobot(q); tube('h', [(0.07, 0, 0.066), (0.098, 0, 0.09), (0.116, 0, 0.072), (0.103, 0, 0.044), (0.066, 0, 0.036)], 0.0052, w, 14, 5, 8, 2)
    onto(torus('gl', 0.0465, 0.0011, fl('#c9a040', 0.8, True), (0, 0, 0.0698), seg=80, side=6)); warp(bpy.data.objects['gl'], boat)
@thing('sb-platters', set='sandybay', tex=128, tris=150, ao=0.7, view=(10, 8))
def _():      # (three meat plates stood on edge, leaning back: willow pattern in front)
    wil = svg('c_willow', 900, 640, f"""<rect width="900" height="640" fill="#f4f3ee"/><ellipse cx="450" cy="320" rx="438" ry="308" fill="#2b4f94"/><ellipse cx="450" cy="320" rx="410" ry="284" fill="#c9d5ea"/>{''.join(f'<g transform="rotate({i * 15} 450 320)"><path d="M450 44 l22 26 l-22 26 l-22 -26Z" fill="#2b4f94"/></g>' for i in range(24))}<ellipse cx="450" cy="320" rx="318" ry="212" fill="#2b4f94"/><ellipse cx="450" cy="320" rx="306" ry="202" fill="#f1f3f4"/>
<path d="M150 400 Q300 340 420 400 T750 390 L720 440 Q600 520 450 520 T190 440Z" fill="#9db3d8"/><g fill="#2b4f94"><path d="M480 200 H700 L670 226 H510Z M520 226H660V262H520Z M470 262H710L680 288H500Z M516 288H664V372H516Z"/><path d="M300 400 C270 330 280 260 330 210 C310 270 320 330 330 400Z"/><circle cx="300" cy="230" r="44"/><circle cx="360" cy="200" r="40"/><circle cx="330" cy="260" r="34"/><path d="M190 420 Q260 360 330 420 L320 430 Q260 386 200 430Z"/><path d="M430 140 q20 -22 40 0 q20 -22 40 0 q-20 -8 -40 10 q-20 -18 -40 -10"/></g><g fill="#f1f3f4"><path d="M540 300h30v72h-30zM610 300h30v72h-30z"/></g>"""); W_ = lab(wil, 0.8, 1.5); w = china()
    for i, (rx, rz, y, a, m) in enumerate(((0.15, 0.107, 0.0, 14, W_), (0.165, 0.122, 0.022, 12, w), (0.172, 0.132, 0.042, 10, w))):
        N_ = lambda n: [(math.sin(j / n * TAU) * rx, rz + math.cos(j / n * TAU) * rz) for j in range(n)]
        o = slab(f'p{i}', N_(72), 0.011, m, bevel=0.003, seg=3); q = slab(f'p{i}l', N_(20), 0.011, m); light(o, q); place(o, (0.006 * (i - 1), y, 0), (-a, 0, 0)); noback(o, 0.5)
@thing('sb-linen', set='sandybay', tex=128, tris=110, ao=0.8, view=(28, 26))
def _():      # (ironed and folded: the white damask cloth, a red check one, green napkins on top)
    chk = lambda n: (lambda x, y, z: n.mix(n.mix('#f5f1e8', '#d8636a', n.map(n.math('PINGPONG', n.mul(x, 55), 1.0), 0.47, 0.53)), '#b8202c', n.mul(n.map(n.math('PINGPONG', n.mul(n.add(y, z), 55), 1.0), 0.47, 0.53), 0.6)))(*n.xyz())
    cl = lambda nm, col, k=0.0005: mat(nm, make=lambda n: dict(col=col(n) if callable(col) else col, gloss=0.06, bump=n.bump(n.add(n.mul(n.noise(0.02, 4), 0.7), n.mul(n.noise(0.0014, 2), 0.3)), k)))
    folded([(0.3, 0.2, 0.03, cl('dam', '#f0ede4'), 4, 0), (0.28, 0.19, 0.026, cl('chk', chk), 3, 2), (0.26, 0.18, 0.022, cl('cream', '#e2d3ae'), 3, -2), (0.15, 0.15, 0.024, cl('nap', '#2f6b3c'), 5, 6)])
def folded(L, pre='f', off=(0, 0)):
    """a pile of folded cloths: (wide, deep, high, stuff, how many folds show at the front, turned)"""
    z = 0
    for i, (w, d, h, m, k, a) in enumerate(L):
        q = box(f'{pre}{i}_l', (w, d, h), m, (0, 0, h / 2), r=min(0.005, h * 0.3), seg=1)
        t = h / k; parts = []
        for j in range(k): o = box(f'{pre}{i}_{j}', (w - 0.002 * (j % 2), d - 0.003 * ((j * 7) % 3) / 2, t * 0.98), m, (0.0006 * (-1) ** j, 0, t * (j + 0.5)), r=t * 0.42, seg=3); sub(o, 5); puff(o, lambda P, N_: noise(P, 0.05, i * 7 + j, 3) * 0.0016); parts.append(o)
        ql = LOW.pop(q.name, None); q = ql if ql and not isinstance(ql, str) else q
        if ql and not isinstance(ql, str): bpy.data.objects.remove(bpy.data.objects[f'{pre}{i}_l'])
        for o in [pile(f'{pre}g{i}', parts, q)]: warp(o, lambda P: P + np.c_[np.zeros((len(P), 2)), -0.004 * ((P[:, 0] / w * 2) ** 4 + (P[:, 1] / d * 2) ** 4) * np.clip(z / 0.03, 0, 1)]); place(o, (off[0] + 0.002 * (-1) ** i, off[1], z), (0, 0, a))
        z += h * 0.98
def sub(o, k):
    m = bmesh.new(); m.from_mesh(o.data); bmesh.ops.subdivide_edges(m, edges=[e for e in m.edges if e.calc_length() > 0.03], cuts=k, use_grid_fill=True); m.to_mesh(o.data); m.free(); return o


# ================================================================== IN THE DRAWERS AND THE DISHWASHER
def cutlery(kind, nm, l=0.2):
    """a knife, fork or spoon lying along y, its handle towards us (-y), its middle at 0"""
    st = steel('#cfd2d4', 0.8); w = 0.0085; hd = [(-w, -0.5), (w, -0.5), (w * 1.05, -0.42), (w * 0.62, -0.05), (w * 0.5, 0.12)]
    if kind == 'knife': O = [(-0.0078, -0.5), (0.0078, -0.5), (0.0085, -0.4), (0.0068, 0.0), (0.0105, 0.05), (0.0112, 0.3), (0.007, 0.46), (0.0, 0.5), (-0.0065, 0.46), (-0.0068, 0.0), (-0.0085, -0.4)]
    elif kind == 'fork': O = [(-0.008, -0.5), (0.008, -0.5), (0.009, -0.42), (0.0042, 0.05), (0.0046, 0.16), (0.0112, 0.24), (0.012, 0.3)] + [q for t in (0.0098, 0.0034, -0.003, -0.0094) for q in ((t + 0.0021, 0.49), (t - 0.0002, 0.49), (t - 0.0013, 0.31))][:-1] + [(-0.0118, 0.3), (-0.0112, 0.24), (-0.0046, 0.16), (-0.0042, 0.05), (-0.009, -0.42)]
    else: O = [(-0.008, -0.5), (0.008, -0.5), (0.009, -0.42), (0.0036, 0.08), (0.004, 0.18)] + [(math.cos(a) * 0.0165 * (l / 0.2) ** 0.5, 0.33 + math.sin(a) * 0.17) for a in np.linspace(-1.2, math.pi + 1.2, 18)] + [(-0.004, 0.18), (-0.0036, 0.08), (-0.009, -0.42)]
    o = slab(nm, [(x, z * l) for x, z in O], 0.0026, st, bevel=0.0009, seg=2); base._drop(o); LOW.pop(o.name, None); place(o, rot=(-90, 0, 0))
    def bend(P):
        Q = P.copy(); t = P[:, 1] / l; Q[:, 2] += 0.004 * np.sin((t + 0.5) * 3.1) * (kind != 'knife')
        if kind == 'spoon': d = np.clip(1 - (P[:, 0] / 0.0165) ** 2 - ((t - 0.33) / 0.17) ** 2, 0, 1); Q[:, 2] -= 0.0055 * d
        return Q
    sub(o, 2) if kind == 'spoon' else None; return warp(o, bend)
@thing('sb-cutlery', set='sandybay', tex=256, tris=110, ao=0.75, cage=0.03, view=(0, 55))
def _():      # (a grey plastic tray in five: forks, knives, spoons, and teaspoons beside the big ones across the back)
    pl = fl('#8f959b', 0.35, texel=0.3); fl_ = fl('#7f858b', 0.3); W_, D_, H = 0.42, 0.42, 0.05; t = 0.004; R = np.random.default_rng(5)
    nobot(box('fr', (W_, t, H), pl, (0, -D_ / 2, H / 2), r=0.0015, seg=2, lo=0)); nobot(box('bk', (W_, t, H), pl, (0, D_ / 2, H / 2), r=0.0015, seg=2, lo=0)); [nobot(box(f's{s}', (t, D_, H), pl, (s * W_ / 2, 0, H / 2), r=0.0015, seg=2, lo=0)) for s in (-1, 1)]
    nobot(box('ac', (W_, t, H * 0.86), pl, (0, 0.09, H * 0.43), r=0.0015, seg=2, lo=0)); X = [-0.21, -0.105, 0, 0.105, 0.21]
    for i in (1, 2, 3): nobot(box(f'd{i}', (t, D_ / 2 + 0.09, H * 0.86), pl, (X[i], -D_ / 4 + 0.045, H * 0.43), r=0.0015, seg=2, lo=0))
    L = [box('base', (W_, D_, 0.004), fl_, (0, 0, 0.002))]
    for c, (kind, n) in enumerate((('fork', 6), ('knife', 6), ('spoon', 6), ('tea', 7))):
        for i in range(n): k = 'spoon' if kind == 'tea' else kind; l = 0.145 if kind == 'tea' else 0.22 if kind == 'knife' else 0.205; o = cutlery(k, f'{kind}{i}', l); L.append(place(o, ((X[c] + X[c + 1]) / 2 + (i % 3 - 1) * 0.021 + R.uniform(-1, 1) * 0.004, -0.06 + R.uniform(-1, 1) * 0.012, 0.007 + (i // 3) * 0.0045 + i * 0.0006), (0, 0, R.uniform(-1, 1) * 5)))
    wd = fl('#c79558', 0.2, grain=(0.004, 0.0002)); a = cutlery('spoon', 'serv', 0.27); L.append(place(a, (-0.03, 0.135, 0.011), (0, 0, 96)))
    for q, (x, y, r) in enumerate(((0.02, 0.17, 83), (-0.02, 0.19, 95))): L.append(place(tube(f'w{q}', [(0, -0.14, 0.012), (0, 0.06, 0.012), (0, 0.13, 0.012)], [0.0055, 0.0055, 0.018], wd, 12, 6, 6, 1, flat=0.45), (x, y, 0.0), (0, 0, r)))
    p = mesh('lo', [(-W_ / 2, -D_ / 2, 0.012), (W_ / 2, -D_ / 2, 0.012), (W_ / 2, D_ / 2, 0.012), (-W_ / 2, D_ / 2, 0.012)], [(0, 1, 2, 3)], fl_, None); pile('all', L, p)
@thing('sb-utensils', set='sandybay', tex=192, tris=170, ao=0.75, cage=0.035, view=(0, 55))
def _():      # (the other top drawer: the foil, the cling film and the baking paper across the back, then the rolling pin, the whisk, the fish slice, the ladle and the tin opener)
    W_, D_ = 0.42, 0.42; ln = mat('liner', make=lambda n: (lambda x, y, z: dict(col=n.mix('#5d6f7c', '#8296a3', n.mul(n.map(n.math('PINGPONG', n.mul(x, 50), 1.0), 0.88, 0.94, 0, 1), 0.7)), gloss=0.2))(*n.xyz())); wd = fl('#cf9d62', 0.25, grain=(0.004, 0.0002)); st = steel('#c9cccf', 0.75); bk = fl('#202124', 0.4); L = [box('base', (W_, D_, 0.003), ln, (0, 0, 0.0015))]
    def roll(nm, y, col, art, ry): c = lab(svg('c_' + nm, 1000, 150, f'<rect width="1000" height="150" fill="{col}"/>' + art), 0.4, 1.3); e = fl(col, 0.35, texel=0.5); b = box(nm, (0.31, 0.046, 0.046), [c, e], (0, y, 0.0265), (0, 0, ry), r=0.0012, seg=2, lo=0); faces(b, lambda n, k: 1 if abs(n.x) > 0.7 or n.y > 0.7 else 0); cut(b, lambda n, k: n.z < -0.9)
    roll('foil', 0.178, '#1f4fa3', T(420, 108, 104, 'Archivo Black', 400, '#fff')('BACOFOIL') + '<path d="M760 0H1000V150H700Z" fill="#c9d0d6"/>' + T(864, 96, 52, 'Oswald', 700, '#1f4fa3')('KITCHEN FOIL'), 0)
    roll('cling', 0.121, '#2f8f4a', T(500, 108, 100, 'Fredoka', 700, '#fff')('Cling Film') + '<path d="M40 30H190V120H40Z" fill="#ffe14a"/>' + T(115, 96, 56, 'Oswald', 700, '#1c5a2c')('60m'), 1.2)
    roll('paper', 0.064, '#b98a55', T(500, 106, 96, 'Oswald', 700, '#fff8ea')('BAKING PAPER'), -1)
    o = turn('pin', [(0, -0.2), (0.008, -0.199), (0.0105, -0.19), (0.0085, -0.165), (0.007, -0.142), (0.0215, -0.139), (0.0225, -0.134), (0.0225, 0.134), (0.0215, 0.139), (0.007, 0.142), (0.0085, 0.165), (0.0105, 0.19), (0.008, 0.199), (0, 0.2)], [(0, -0.2), (0.0095, -0.19), (0.008, -0.14), (0.0225, -0.138), (0.0225, 0.138), (0.008, 0.14), (0.0095, 0.19), (0, 0.2)], wd, 40, 9); place(o, (0, 0.012, 0.0255), (0, 90, 2))
    # (the whisk, the fish slice, the ladle, the tin opener: drawn on the drawer's bottom)
    for i in range(5): w = (i - 2) / 2 * 0.03; L.append(_tube(f'wh{i}', curve([(0.055, -0.045, 0.012), (0.09, -0.045 + w * 0.8, 0.012 + 0.004 * (2 - abs(i - 2))), (0.14, -0.045 + w, 0.013 + 0.005 * (2 - abs(i - 2))), (0.183, -0.045 + w * 0.6, 0.012 + 0.003 * (2 - abs(i - 2))), (0.193, -0.045, 0.012)], 8), [0.0011] * 33, st, 8))
    L += [_tube('whh', curve([(-0.11, -0.045, 0.011), (-0.06, -0.045, 0.011), (0.02, -0.045, 0.011), (0.057, -0.045, 0.012)], 6), [0.009] * 6 + [0.0095] * 6 + [0.0075] * 7, st, 18), torus('whr', 0.007, 0.0015, st, (-0.118, -0.045, 0.01), seg=30, side=8)]
    f = slab('fs', [(0.07, -0.035), (0.165, -0.042), (0.165, 0.042), (0.07, 0.035)], 0.0016, bk, (0, -0.105, 0.0085), (-90, 0, 0), bevel=0.0005, holes=[[(0.085 + 0.0, q - 0.004), (0.15, q - 0.004), (0.15, q + 0.004), (0.085, q + 0.004)] for q in (-0.02, 0, 0.02)]); L += [f, _tube('fsh', curve([(-0.15, -0.105, 0.011), (-0.05, -0.105, 0.012), (0.03, -0.105, 0.013), (0.075, -0.105, 0.0095)], 6), [0.009] * 9 + [0.0065] * 10, bk, 16)]
    q = lathe('ld', curve([(0, 0.0), (0.02, 0.002), (0.034, 0.012), (0.04, 0.026)], 5) + [(0.038, 0.026), (0.032, 0.013), (0.018, 0.004), (0, 0.003)], st, 48, None); L += [place(q, (0.135, -0.172, 0.006)), _tube('ldh', curve([(-0.15, -0.172, 0.01), (-0.02, -0.172, 0.01), (0.07, -0.172, 0.016), (0.1, -0.172, 0.031)], 6), [0.0055] * 19, st, 12)]
    L += [box(f'to{j}', (0.012, 0.085, 0.009), fl('#c4202a', 0.45), (-0.178 + j * 0.022, -0.115, 0.01), (0, 0, (j * 2 - 1) * -5), r=0.004, seg=3) for j in (0, 1)] + [cyl('tow', 0.013, 0.013, 0.006, st, (-0.167, -0.058, 0.008), seg=36, bevel=0.001), box('tob', (0.03, 0.012, 0.005), st, (-0.167, -0.05, 0.018), (0, 0, 80), r=0.002, seg=2)]
    p = mesh('lo', [(-W_ / 2, -D_ / 2, 0.01), (W_ / 2, -D_ / 2, 0.01), (W_ / 2, D_ / 2, 0.01), (-W_ / 2, D_ / 2, 0.01)], [(0, 1, 2, 3)], ln, None); pile('all', L, p)
@thing('sb-teatowels', set='sandybay', tex=192, tris=180, ao=0.8, view=(10, 48))
def _():      # (two piles: a red stripe, a green check, a printed robin... all ironed; an oven glove on the end)
    cl = lambda nm, f: mat(nm, make=lambda n: dict(col=f(n, *n.xyz()), gloss=0.05, bump=n.bump(n.add(n.mul(n.noise(0.02, 4), 0.6), n.mul(n.noise(0.0016, 2), 0.4)), 0.0005)), texel=1.2)
    st = lambda n, v, p, a, b: n.map(n.math('PINGPONG', n.mul(v, p), 1.0), a, b)
    red = cl('tr', lambda n, x, y, z: n.mix('#f4f0e6', '#c1202c', n.mul(st(n, x, 60, 0.6, 0.64), n.map(n.math('ABSOLUTE', n.add(n.math('ABSOLUTE', n.add(x, 0.105)), -0.055)), 0.022, 0.023, 1, 0)))); blu = cl('tb', lambda n, x, y, z: n.mix(n.mix('#f2efe6', '#7f9fc4', st(n, x, 48, 0.46, 0.54)), '#3c64a0', n.mul(st(n, y, 48, 0.46, 0.54), 0.6))); grn = cl('tg', lambda n, x, y, z: n.mix(n.mix('#eef0e4', '#74a27a', st(n, x, 40, 0.46, 0.54)), '#2f6b3c', n.mul(st(n, y, 40, 0.46, 0.54), 0.65))); cre = cl('tc', lambda n, x, y, z: n.mix('#efe6cf', '#b98a3a', n.map(n.math('ABSOLUTE', n.add(n.math('ABSOLUTE', n.add(x, -0.105)), -0.07)), 0.003, 0.004, 1, 0)))
    folded([(0.2, 0.3, 0.03, grn, 3, 0), (0.198, 0.29, 0.03, blu, 3, 1), (0.196, 0.285, 0.028, red, 3, -1)], 'a', (-0.105, 0)); folded([(0.2, 0.3, 0.03, blu, 3, 0), (0.196, 0.29, 0.03, grn, 3, -1.5), (0.198, 0.285, 0.028, cre, 3, 1)], 'b', (0.105, 0))
def wire(nm, P, r=0.0018, m=None, lo=3, closed=False): return light(_tube(nm, P, [r] * len(P), m, 10, closed), _tube(nm + '_lo', P, [r * 1.15] * len(P), m, lo, closed, None, False))
def rack(W_, D_, H, m, n=9, feet=True):
    c = lambda x, y, z: (x, y, z); Q = lambda w, d, z: [(-w, -d, z), (w, -d, z), (w, d, z), (-w, d, z)]
    wire('r0', Q(W_ / 2 - 0.008, D_ / 2 - 0.008, 0.012), 0.0022, m, 4, True); wire('r1', Q(W_ / 2, D_ / 2, H), 0.0026, m, 4, True)
    for i in range(n): x = (i / (n - 1) - 0.5) * (W_ - 0.05); wire(f'a{i}', [(x, -D_ / 2, H), (x, -D_ / 2 + 0.01, 0.012), (x, D_ / 2 - 0.01, 0.012), (x, D_ / 2, H)], 0.0017, m)
@thing('sb-dish-low', set='sandybay', tex=256, tris=900, ao=0.7, view=(20, 30))
def _():      # (the bottom rack: plates stood in a row, the cutlery basket)
    m = fl('#aab0b6', 0.5); rack(0.47, 0.44, 0.09, m, 8); a = banded('rimA', 0.118, [(0.104, 0.1115, '#6f8fae')]); b = china('#f3f1ea')
    for i in range(9):
        r = 0.118 if i % 3 != 2 else 0.095; o = plate(f'p{i}', r, 0, a if i % 3 != 2 else b, 56); q = lathe(f'p{i}_lo', [(0, 0), (r * 0.6, 0.0), (r, 0.016), (r * 0.62, 0.0045), (0, 0.004)], a, 14, None, 40); light(o, q); place(o, (-0.055, -0.17 + i * 0.041, 0.014 + r), (82, 0, 0))
    g = fl('#7d8288', 0.4); nobot(box('bk', (0.1, 0.24, 0.1), mat('bskt', make=lambda n: (lambda x, y, z: dict(col=n.mix('#8a9096', '#3a3d42', n.mul(n.map(n.math('PINGPONG', n.mul(n.add(x, y), 110), 1.0), 0.45, 0.55), n.map(n.math('PINGPONG', n.mul(z, 80), 1.0), 0.3, 0.4))), gloss=0.4))(*n.xyz())), (0.165, -0.04, 0.066), r=0.006, seg=3, taper=(1.06, 1.04))); st = steel('#cfd2d4', 0.8); R = np.random.default_rng(3)
    for i in range(9): x, y = 0.145 + (i % 2) * 0.04, -0.13 + i * 0.022; h = 0.075 + R.uniform(0, 1) * 0.02; o = tube(f'k{i}', [(x, y, 0.09), (x + R.uniform(-1, 1) * 0.01, y, 0.115 + h * 0.6), (x + R.uniform(-1, 1) * 0.016, y + R.uniform(-1, 1) * 0.01, 0.115 + h)], [0.004, 0.0045, 0.0095], st, 10, 4, 5, 1, flat=0.3)
@thing('sb-dish-top', set='sandybay', tex=256, tris=900, ao=0.7, view=(20, 35))
def _():      # (the top rack: mugs and tumblers upside down, a little bowl or two)
    m = fl('#aab0b6', 0.5); rack(0.47, 0.44, 0.07, m, 8); C_ = ['#f4f0e6', '#c1152a', '#2f6d73', '#e2b23c', '#f4f0e6', '#3c64a0']
    for i in range(6):
        c = china(C_[i]); r, h = 0.041, 0.09; x, y = -0.17 + (i % 2) * 0.115, -0.15 + (i // 2) * 0.13; o = turn(f'm{i}', [(r - 0.004, 0.02), (r - 0.0036, 0.003), (r - 0.002, 0), (r, 0.002), (r, h * 0.7), (r * 0.92, h - 0.004), (r * 0.88, h), (r * 0.8, h - 0.002), (r * 0.74, h - 0.003), (0, h - 0.003)], [(r, 0), (r, h * 0.8), (r * 0.86, h), (0, h - 0.002)], c, 56, 12); H = tube(f'h{i}', [(0, -r + 0.003, h * 0.8), (0, -r - 0.026, h * 0.72), (0, -r - 0.026, h * 0.36), (0, -r + 0.003, h * 0.2)], 0.0055, c, 12, 4, 6, 1, flat=1.4)
        for q in (o, H): place(q, (x, y, 0.016), (0, 0, 120 + i * 47))
    gl = mat('tumb', make=lambda n: dict(col=n.mix('#d9e6ea', '#a9c3cc', n.map(n.math('PINGPONG', n.mul(n.xyz(n.uv())[0], 12), 1.0), 0.3, 0.7)), gloss=0.95))
    for i in range(4): x, y = 0.075, -0.16 + i * 0.1; place(turn(f'g{i}', [(0.034, 0), (0.035, 0.002), (0.029, 0.11), (0.027, 0.112), (0, 0.108)], [(0.035, 0), (0.029, 0.111), (0, 0.108)], gl, 48, 10), (x, y, 0.016))
    w = china()
    for i in range(3): r = 0.065; o = turn(f'b{i}', curve([(r, 0), (r * 0.93, 0.02), (r * 0.6, 0.042), (r * 0.42, 0.048)], 4) + [(r * 0.4, 0.054), (r * 0.34, 0.054), (r * 0.33, 0.05), (0, 0.049)], [(r, 0), (r * 0.88, 0.026), (r * 0.42, 0.05), (r * 0.36, 0.054), (0, 0.049)], w, 56, 14); place(o, (0.165, -0.13 + i * 0.12, 0.03), (-52, 0, 8))


# ================================================================== IN THE FRIDGE AND FREEZER
@thing('sb-trifle', set='sandybay', tex=128, tris=420, ao=0.35, view=(20, 28))
def _():      # (a cut-glass bowl: sponge and jelly, custard, cream, cherries and hundreds and thousands)
    r = 0.1
    def lay(n):
        a, b, _ = n.xyz(n.uv()); w = n.add(b, n.mul(n.add(n.noise(0.03, 3), -0.5), 0.09)); c = n.ramp(w, [(0.0, '#e9eef0'), (0.12, '#b3121e'), (0.2, '#c81a28'), (0.44, '#a50f1c'), (0.47, '#f2cf56'), (0.68, '#f6d968'), (0.715, '#fbf7ec'), (0.93, '#fffdf6')]); fr = n.mul(n.map(n.voronoi(0.026), 0.25, 0.34, 1, 0), n.map(b, 0.4, 0.42, 1, 0)); c = n.mix(c, '#e8a07a', n.mul(fr, 0.7)); cu = n.math('PINGPONG', n.mul(a, 28), 1.0); return dict(col=n.mix(c, '#ffffff', n.mul(n.map(cu, 0.86, 0.98), 0.35)), gloss=0.95, bump=n.bump(cu, 0.0018))
    g = mat('layers', make=lay, texel=1.3); gl = fl('#dfeaee', 0.95); cr = mat('cream', make=lambda n: dict(col=n.mix('#fffaf0', '#efe3c8', n.map(n.noise(0.02, 3), 0.5, 0.8, 0, 0.5)), gloss=0.35))
    nobot(turn('foot', curve([(0.052, 0), (0.05, 0.004), (0.02, 0.012), (0.017, 0.022)], 4), [(0.052, 0), (0.05, 0.004), (0.017, 0.02)], gl, 64, 14)); nobot(turn('bowl', curve([(0.02, 0.02), (0.06, 0.026), (0.086, 0.05), (0.096, 0.09), (r, 0.124)], 6), [(0.02, 0.02), (0.066, 0.029), (0.09, 0.056), (r, 0.124)], g, 96, 20)); L = []
    t = lathe('top', [(r, 0.124), (r - 0.002, 0.1245), (r - 0.004, 0.121), (0.09, 0.12), (0.05, 0.127), (0, 0.129)], cr, 72, None, 180); sub2(t, 0); L.append(t)
    for i in range(11): a = i / 11 * TAU; L.append(place(lathe(f'sw{i}', curve([(0.0135, 0), (0.0145, 0.004), (0.011, 0.01), (0.005, 0.017), (0, 0.021)], 4), cr, 32, None, 180), (math.cos(a) * 0.08, math.sin(a) * 0.08, 0.121))); warp(L[-1], lambda P, a=a: swirl(P, (math.cos(a) * 0.08, math.sin(a) * 0.08)))
    ch = fl('#b90f1d', 0.95)
    for i in range(6): a = i / 6 * TAU + 0.3; L.append(ball(f'ch{i}', 0.009, ch, (math.cos(a) * 0.045, math.sin(a) * 0.045, 0.134), sub=3)); L.append(tube(f'st{i}', [(math.cos(a) * 0.045, math.sin(a) * 0.045, 0.142), (math.cos(a) * 0.05, math.sin(a) * 0.05, 0.154)], 0.0008, fl('#4c5a1c', 0.3), 6, 3, 2, 1))
    G = np.random.default_rng(2); K = ['#e8303a', '#f6c81f', '#3f9a4a', '#3c74c8', '#e86aa4', '#ffffff']
    for i in range(90): a, d = G.uniform(0, TAU), 0.066 * G.uniform(0, 1) ** 0.5; L.append(ball(f's{i}', 0.0016, fl(K[i % 6], 0.4), (math.cos(a) * d, math.sin(a) * d, 0.1305 - d * 0.045), sub=1))
    pile('cream', L, lathe('cream_lo', [(r, 0.124), (0.082, 0.137), (0.062, 0.128), (0.04, 0.136), (0, 0.131)], cr, 20, None, 180))
def sub2(o, k): return o
def swirl(P, c, k=9, d=0.13):
    """grooves winding up a blob of piped cream"""
    X, Y = P[:, 0] - c[0], P[:, 1] - c[1]; a = np.arctan2(Y, X); r = np.hypot(X, Y); f = 1 + d * np.cos(a * 6 + P[:, 2] * 260); Q = P.copy(); Q[:, 0] = c[0] + X * f; Q[:, 1] = c[1] + Y * f; return Q
@thing('sb-cheeseboard', set='sandybay', tex=192, tris=620, ao=0.7, view=(20, 35))
def _():      # (cheddar, brie, stilton, grapes and crackers on a wooden board)
    wd = mat('brd', make=lambda n: dict(col=n.ramp(n.noise(0.02, 5, 0.6, at=n.scale(n.obj(), (0.12, 1, 1))), [(0.3, '#7a4f28'), (0.5, '#99683a'), (0.72, '#b58450')]), gloss=0.25, bump=n.bump(n.noise(0.004, 3, at=n.scale(n.obj(), (0.1, 1, 1))), 0.0003))); nobot(box('bd', (0.25, 0.17, 0.016), wd, (0, 0, 0.008), r=0.004, seg=3))
    def wedge(nm, r, a0, a1, h, m, at, rot, n=10, lo=4):
        P = lambda k: [(0, 0)] + [(math.sin(a) * r, math.cos(a) * r) for a in np.linspace(math.radians(a0), math.radians(a1), k + 1)]; o = slab(nm, P(n), h, m, bevel=0.0012, seg=2); q = slab(nm + 'l', P(lo), h, m); light(o, q); return place(place(o, rot=(90, 0, 0)), (at[0], at[1], at[2] + h / 2), (0, 0, rot))
    ched = mat('ched', make=lambda n: dict(col=n.mix('#eeb441', '#e2a02c', n.noise(0.02, 4)), gloss=0.25, bump=n.bump(n.noise(0.006, 4), 0.0006))); brie = mat('brie', make=lambda n: (lambda x, y, z: dict(col=n.mix('#f4e3a8', '#fbf8ee', n.map(n.math('ABSOLUTE', n.add(z, -0.031)), 0.0118, 0.0125)), gloss=0.2, bump=n.bump(n.noise(0.004, 4), 0.0005)))(*n.xyz()))
    stil = mat('stil', make=lambda n: dict(col=n.mix(n.mix('#f1e7c4', '#e3d5a4', n.noise(0.02, 3)), '#4c6a78', n.mul(n.map(n.math('ABSOLUTE', n.add(n.noise(0.022, 5, 0.65, distort=1.5), -0.5)), 0.0, 0.045, 1, 0), 0.85)), gloss=0.15, bump=n.bump(n.noise(0.005, 5), 0.001)))
    wedge('ch', 0.085, -26, 26, 0.045, ched, (-0.075, 0.062, 0.016), 180); wax = mat('wax', '#8d1f1a', 0.55); wedge('br', 0.052, 40, 330, 0.03, brie, (0.03, 0.03, 0.016), 20, 40, 14); wedge('st', 0.08, -20, 20, 0.05, stil, (0.095, 0.04, 0.016), 168)
    cr = mat('crk', make=lambda n: (lambda x, y, z: dict(col=n.mix(n.ramp(n.noise(0.012, 4), [(0.35, '#c98f48'), (0.6, '#e6bd7c')]), '#8d5c22', n.map(n.voronoi(0.011, rand=0.1), 0.08, 0.14, 1, 0)), gloss=0.1))(*n.xyz()))
    for i in range(5): place(cyl(f'k{i}', 0.0215, 0.0215, 0.0035, cr, seg=40, lo=12, bevel=0.0015), (-0.03 + i * 0.0155, -0.052 + i * 0.002, 0.019 + i * 0.0032), (0, -14, 10))
    gr = mat('grp', make=lambda n: dict(col=n.mix(n.ramp(n.noise(0.02, 3), [(0.35, '#7fa63a'), (0.65, '#a9c95a')]), '#d9e6b4', n.map(n.noise(0.01, 3), 0.55, 0.75, 0, 0.5)), gloss=0.85)); R = np.random.default_rng(6); C = [(-0.095 + (i % 5) * 0.0145 + (i // 5 % 2) * 0.007 + R.uniform(-1, 1) * 0.002, -0.066 + (i // 5 % 3) * 0.0135 + R.uniform(-1, 1) * 0.002, 0.024 + (i // 15) * 0.012) for i in range(24)]
    L = [ball(f'g{i}', 0.0085, gr, c, (1, 1, 1.1), sub=3) for i, c in enumerate(C)]; q = sdf('glo', lambda P: S.join(0.006, *[S.ball(P, c, 0.0085) for c in C]), (-0.115, -0.085, 0.012), (-0.015, -0.02, 0.055), gr, 26); d = q.modifiers.new('d', 'DECIMATE'); d.ratio = 130 / base._tris(q.data); bpy.context.view_layer.update(); base._apply(q); pile('grapes', L, q)
@thing('sb-cream', set='sandybay', tex=128, tris=70, ao=0.4)
def _():
    r, h = 0.035, 0.115; L = lab(svg('c_cream', 880, 420, f"""<rect width="880" height="420" fill="#fdfcf6"/><path d="M0 300 Q220 210 440 290 T880 270 V420H0Z" fill="#2f62b0"/>{T(440, 130, 92, 'Archivo Black', 400, '#23508f')('Double')}{T(440, 236, 92, 'Archivo Black', 400, '#23508f')('Cream')}{T(440, 380, 52, 'Oswald', 700, '#fff')('300ml')}"""), 0.4); foil = steel('#8fb0dc', 0.6)
    noback(turn('pot', [(0, 0), (r * 0.82, 0), (r * 0.84, 0.002), (r * 0.99, h - 0.006), (r * 1.06, h - 0.005), (r * 1.06, h - 0.001), (r, h), (0, h - 0.0005)], [(r * 0.84, 0), (r, h - 0.006), (r * 1.06, h - 0.004), (r * 1.05, h), (0, h)], [L, foil], 64, 12, [0, 0, 0, 0, 1, 1, 1]), 0.8)
@thing('sb-butter', set='sandybay', tex=96, tris=30, ao=0.4)
def _():
    L = lab(svg('c_butter', 760, 460, f"""<rect width="760" height="460" fill="#c9d1d6"/><rect x="26" y="26" width="708" height="408" rx="60" fill="#dfe5e8"/>{T(380, 236, 190, 'Lobster', 400, '#1c7a3c')('Lurpak')}{T(380, 356, 92, 'Oswald', 700, '#1a3f7a')('BUTTER')}"""), 0.4); s_ = fl('#e6eaec', 0.4); b = box('tb', (0.125, 0.085, 0.04), s_, (0, 0, 0.02), r=0.01, seg=4, taper=(1.05, 1.06)); nobot(b); q = box('ld', (0.135, 0.094, 0.011), [s_, L], (0, 0, 0.0445), r=0.004, seg=3); faces(q, lambda n, c: 1 if n.z > 0.7 else 0); nobot(q)
@thing('sb-eggs', set='sandybay', tex=128, tris=90, ao=0.6, view=(20, 30))
def _():      # (a grey-brown pulp box of six, its label on the lid)
    pulp = mat('pulp', make=lambda n: dict(col=n.mix('#a89a84', '#8d806c', n.noise(0.006, 4)), gloss=0.03, bump=n.bump(n.noise(0.0025, 3), 0.0004))); L = lab(svg('c_eggs', 600, 300, f"""<rect width="600" height="300" fill="#f6e7b0"/>{T(300, 140, 120, 'Archivo Black', 400, '#8a4a12')('EGGS')}{T(300, 250, 88, 'Oswald', 700, '#c1521a')('FREE RANGE')}"""), 0.1, 1.5)
    b = box('bt', (0.15, 0.1, 0.034), pulp, (0, 0, 0.017), r=0.008, seg=3, taper=(1.06, 1.08)); sub(b, 10); puff(b, lambda P, N_: 0.0035 * np.cos(P[:, 0] / 0.05 * TAU) * (np.abs(N_[:, 2]) < 0.5)); nobot(b); t = box('tp', (0.158, 0.107, 0.034), pulp, (0, 0, 0.0525), r=0.008, seg=3, taper=(0.9, 0.86)); sub(t, 10); puff(t, lambda P, N_: 0.0025 * np.cos(P[:, 0] / 0.05 * TAU) * (np.abs(N_[:, 2]) < 0.5)); nobot(t); onto(box('lb', (0.1, 0.055, 0.0006), L, (0, 0, 0.0698)))
def veg(rnd, x0, x1, y0, y1, z, n=0):
    """a tumble of vegetables: tomatoes, peppers, carrots, sprouts, a cucumber, a lettuce"""
    L = []; tm = mat('tom', make=lambda n: dict(col=n.mix('#d1241a', '#e8502a', n.map(n.noise(0.03, 3), 0.5, 0.7)), gloss=0.85)); gs = fl('#3f7a2a', 0.3); pep = fl('#e8b81f', 0.85); pep2 = fl('#c81f22', 0.85); car = mat('car', make=lambda n: dict(col=n.mix('#e8761f', '#c65a10', n.map(n.wave(0.006, 'X', 3), 0.6, 0.9)), gloss=0.35)); cuc = mat('cuc', make=lambda n: dict(col=n.mix('#2c6a26', '#5b963e', n.map(n.noise(0.008, 4, at=n.scale(n.obj(), (0.15, 1, 1))), 0.45, 0.7)), gloss=0.55, bump=n.bump(n.voronoi(0.008), 0.0006))); let = mat('let', make=lambda n: dict(col=n.ramp(n.noise(0.02, 5, 0.65), [(0.3, '#4f8f2c'), (0.55, '#86bd45'), (0.75, '#c8df83')]), gloss=0.3, bump=n.bump(n.noise(0.008, 4), 0.002))); spr = mat('spr', make=lambda n: dict(col=n.ramp(n.noise(0.012, 5, 0.65, distort=1.2), [(0.3, '#4d8a2f'), (0.6, '#82b24c'), (0.8, '#c4d98a')]), gloss=0.3, bump=n.bump(n.noise(0.006, 4, distort=1), 0.0015)))
    def tom(i, x, y, z_): L.append(ball(f't{i}', 0.031, tm, (x, y, z_), (1, 1, 0.86))); L.extend(tube(f'tc{i}{k}', [(x, y, z_ + 0.027), (x + math.cos(k * 1.26) * 0.008, y + math.sin(k * 1.26) * 0.008, z_ + 0.0285), (x + math.cos(k * 1.26) * 0.015, y + math.sin(k * 1.26) * 0.015, z_ + 0.026)], [0.002, 0.0022, 0.0005], gs, 8, 4, 4, 1) for k in range(5))
    def pepper(i, x, y, z_, m, a): o = ball(f'p{i}', 0.042, m, scale=(1, 1, 1.1), sub=5); warp(o, lambda P: np.c_[P[:, :2] * (1 + 0.13 * np.cos(4 * np.arctan2(P[:, 1], P[:, 0])))[:, None] * (1 - 0.18 * np.clip(-P[:, 2] / 0.04, 0, 1))[:, None], P[:, 2] - 0.018 * np.exp(-(np.hypot(P[:, 0], P[:, 1]) / 0.014) ** 2) * (P[:, 2] > 0)]); s_ = tube(f'ps{i}', [(0, 0, 0.026), (0.001, 0, 0.044), (0.005, 0, 0.058)], [0.0085, 0.0055, 0.0065], gs, 12, 5, 4, 1); [place(q, (x, y, z_), a) for q in (o, s_)]; L.extend((o, s_))
    def carrot(i, x, y, z_, a): L.append(place(tube(f'c{i}', [(-0.075, 0, 0), (-0.02, 0, 0.002), (0.05, 0, 0), (0.085, 0, 0)], [0.0028, 0.0105, 0.015, 0.011], car, 20, 8, 8, 2), (x, y, z_), (0, 0, a))); L.append(place(tube(f'cg{i}', [(0.082, 0, 0), (0.1, 0.002, 0.004)], [0.006, 0.004], gs, 8, 4, 2, 1), (x, y, z_), (0, 0, a)))
    def head(i, x, y, z_, r, m, k): o = ball(f'l{i}', r, m, (0, 0, 0), sub=5); puff(o, lambda P, N_: r * k * (noise(P, r * 0.55, i, 3) + 0.6 * np.abs(noise(P, r * 0.3, i + 9, 2)))); L.append(place(o, (x, y, z_)))
    return L, tom, pepper, carrot, head, cuc
@thing('sb-crisper', set='sandybay', tex=256, tris=40, ao=0.7, cage=0.07, view=(20, 30))
def _():      # (the salad drawer: a clear box with its lip and handle, the veg showing through)
    W_, D_, H = 0.44, 0.56, 0.2; L, tom, pepper, carrot, head, cuc = veg(None, 0, 0, 0, 0, 0); f = -D_ / 2
    head(1, -0.13, f + 0.1, 0.085, 0.07, bpy.data.materials['let'], 0.12); pepper(1, 0.0, f + 0.07, 0.055, bpy.data.materials['#e8b81f0.85FalseNone1.0'], (12, 0, 0)); pepper(2, 0.085, f + 0.075, 0.05, bpy.data.materials['#c81f220.85FalseNone1.0'], (-10, 12, 40)); [tom(i, *p) for i, p in enumerate(((0.17, f + 0.05, 0.035), (0.045, f + 0.045, 0.125), (0.175, f + 0.1, 0.085), (0.11, f + 0.05, 0.125)))]
    [head(10 + i, x, y, z, 0.021, bpy.data.materials['spr'], 0.1) for i, (x, y, z) in enumerate(((-0.05, f + 0.035, 0.024), (-0.18, f + 0.035, 0.024), (-0.2, f + 0.06, 0.06), (-0.06, f + 0.04, 0.135), (-0.03, f + 0.05, 0.16), (0.19, f + 0.04, 0.13)))]; [carrot(i, x, y, z, a) for i, (x, y, z, a) in enumerate(((-0.02, f + 0.16, 0.13, 8), (0.03, f + 0.2, 0.14, -6), (0.0, f + 0.24, 0.125, 14), (0.1, f + 0.18, 0.12, 60)))]
    L.append(tube('cu', [(-0.19, f + 0.33, 0.12), (0.0, f + 0.34, 0.125), (0.16, f + 0.32, 0.12)], [0.017, 0.021, 0.016], cuc, 24, 8, 8, 1)); head(3, -0.12, f + 0.42, 0.09, 0.075, bpy.data.materials['let'], 0.12); [tom(20 + i, x, y, 0.12) for i, (x, y) in enumerate(((0.05, f + 0.42), (0.12, f + 0.44), (0.08, f + 0.49), (0.16, f + 0.39)))]
    bg = mat('ins', make=lambda n: dict(col='#cfe0e6', gloss=0.6)); clr = fl('#e4eff3', 0.85); L.append(box('bk', (W_ - 0.01, D_ - 0.004, 0.004), bg, (0, 0.004, 0.004))); L.append(box('bk2', (W_ - 0.01, 0.004, H - 0.03), bg, (0, f + 0.15, H / 2 - 0.02)))
    L += [box('l1', (W_, 0.012, 0.03), clr, (0, f + 0.006, H - 0.015), r=0.004, seg=3), box('l2', (W_, 0.008, 0.014), clr, (0, f + 0.004, 0.007), r=0.003, seg=3)] + [box(f'l3{s}', (0.014, 0.008, H), clr, (s * (W_ / 2 - 0.007), f + 0.004, H / 2), r=0.003, seg=3) for s in (-1, 1)] + [box(f'l4{s}', (0.014, D_, 0.014), clr, (s * (W_ / 2 - 0.007), 0, H - 0.007), r=0.003, seg=3) for s in (-1, 1)] + [box('l5', (W_, 0.014, 0.014), clr, (0, -f - 0.007, H - 0.007), r=0.003, seg=3)]
    q = box('lo', (W_, D_, H), clr, (0, 0, H / 2)); pile('all', L, q); LOW['all'] = q; cut(bpy.data.objects['all'], lambda n, c: n.z < -0.9 or n.y > 0.9 or abs(n.x) > 0.9); light(box('hd', (0.2, 0.014, 0.022), clr, (0, f - 0.007, H - 0.02), r=0.005, seg=3), box('hd_lo', (0.2, 0.014, 0.022), clr, (0, f - 0.007, H - 0.02)))
@thing('sb-leftovers', set='sandybay', tex=128, tris=330, ao=0.6, view=(20, 30))
def _():      # (what's left of the turkey, on a plate, under kitchen foil tucked in round it)
    plate_ = plate('pl', 0.115, 0, banded('rimA', 0.115, [(0.103, 0.111, '#6f8fae')])); light(plate_, lathe('pl_lo', [(0.06, 0), (0.07, 0.003), (0.115, 0.0165), (0.07, 0.008)], china(), 20, None, 50))
    foil = mat('foil', make=lambda n: dict(col='#d5d8da', gloss=0.75, metal=True, bump=n.bump(n.add(n.mul(n.voronoi(0.013, 'DISTANCE_TO_EDGE', at=n.obj()), 1.0), n.mul(n.noise(0.01, 5, 0.7), 0.8)), 0.0032)))
    def dome(k):
        def fn(U, V):
            a = U * TAU; t = V; r = 0.103 * np.sin(np.clip(t, 0, 1) * np.pi / 2) ** 0.75; h = 0.068 * np.cos(t * np.pi / 2) ** 0.8; h = h * (1 + 0.1 * np.cos(a * 2 + 0.6)); f = 1 + k * 0.035 * np.sin(a * 19 + 3 * np.sin(a * 3)) * t ** 4; return np.cos(a) * r * f * 1.06, np.sin(a) * r * f * 0.95, 0.013 + h
        return fn
    o = grid('foil', dome(1), 160, 40, foil, None, 50, True); light(o, grid('foil_lo', dome(0), 18, 6, foil, None, 60, True))
    for q in (o, LOW['foil']): b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); (sum(f.normal.z for f in b.faces) < 0) and bmesh.ops.reverse_faces(b, faces=b.faces); b.to_mesh(q.data); b.free()
    puff(o, lambda P, N_: 0.0035 * noise(P, 0.03, 2, 4) + 0.0022 * np.abs(noise(P, 0.018, 8, 2)))
def pillow(art, back, sz, seed, texel=1.5):
    """a frozen-food bag lying flat, lumpy with what's in it, its ends sealed flat"""
    w, d, h = sz; A = mat('bagart' + str(seed), make=lambda n: dict(col=n.img(art, n.vec(n.add(n.mul(n.xyz()[0], 1 / w), 0.5), n.add(n.mul(n.xyz()[1], 1 / d), 0.5), 0))[0], gloss=0.6, bump=n.bump(n.noise(0.012, 4, 0.6), 0.0016)), texel=texel)
    def fn(k, s):
        def f(U, V):
            x, y = (U - 0.5), (V - 0.5); e = np.clip(1 - np.abs(x * 2) ** 6, 0, 1) * np.clip(1 - np.abs(y * 2) ** 4, 0, 1); z = h / 2 + s * h / 2 * e ** 0.55; wv = k * 0.004 * np.sin(y * 60) * (np.abs(x) > 0.46); return x * w, y * d, z + wv
        return f
    def both(nu, nv, k, nm):
        T_ = grid(nm + 't', fn(k, 1), nu, nv, A, None, 60); B_ = grid(nm + 'b', fn(k, -0.98), nu, nv, A, None, 60); b = bmesh.new(); b.from_mesh(B_.data); bmesh.ops.reverse_faces(b, faces=b.faces); b.to_mesh(B_.data); b.free(); return T_, B_
    t, b = both(80, 60, 1, 'h'); t2, b2 = both(8, 6, 0, 'l'); puff(t, lambda P, N_: 0.0042 * noise(P, 0.02, seed, 2) * np.clip(1 - np.abs(P[:, 0] / w * 2) ** 8, 0, 1)); light(t, t2); light(b, b2); cut(b, lambda n, c: n.z < -0.93)
@thing('sb-frozen-peas', set='sandybay', tex=128, tris=170, ao=0.5, view=(15, 50))
def _():
    P = ''.join(f'<circle cx="{60 + (i * 89) % 680}" cy="{390 + (i * 43) % 140}" r="34" fill="{["#6fb52e", "#82c93c", "#5aa022"][i % 3]}" stroke="#2f6a14" stroke-width="4"/><circle cx="{50 + (i * 89) % 680}" cy="{380 + (i * 43) % 140}" r="9" fill="#d9f2b4"/>' for i in range(44))
    pillow(svg('c_fpeas', 800, 560, f"""<rect width="800" height="560" fill="#1f8a3a"/><rect width="800" height="34" fill="#17702e"/>{P}<rect x="60" y="60" width="680" height="120" rx="60" fill="#fff"/>{T(400, 152, 98, 'Fredoka', 700, '#1f6db5')('Birds Eye')}{T(400, 330, 150, 'Archivo Black', 400, '#fff', extra='stroke="#17602c" stroke-width="16" paint-order="stroke"')('GARDEN PEAS')}""".replace('>GARDEN PEAS<', ' textLength="700" lengthAdjust="spacingAndGlyphs">GARDEN PEAS<')), '#1f8a3a', (0.2, 0.14, 0.05), 3)
@thing('sb-frozen-roasties', set='sandybay', tex=128, tris=170, ao=0.5, view=(15, 50))
def _():
    P = ''.join(f'<ellipse cx="{70 + (i * 139) % 680}" cy="{410 + (i * 61) % 120}" rx="70" ry="46" fill="{["#e0a246", "#d08a30", "#eab85e"][i % 3]}" stroke="#8a5210" stroke-width="5" transform="rotate({i * 37 % 60 - 30} {70 + (i * 139) % 680} {410 + (i * 61) % 120})"/>' for i in range(20))
    pillow(svg('c_froast', 800, 560, f"""<rect width="800" height="560" fill="#b3161f"/>{P}<ellipse cx="400" cy="120" rx="330" ry="92" fill="#fff3d0"/>{T(400, 152, 92, 'Lobster', 400, '#b3161f')('Aunt Bessie&#8217;s')}{T(400, 300, 100, 'Archivo Black', 400, '#ffe27a', extra='textLength="680" lengthAdjust="spacingAndGlyphs" stroke="#6b0c12" stroke-width="12" paint-order="stroke"')('ROAST POTATOES')}"""), '#b3161f', (0.24, 0.16, 0.06), 5)
@thing('sb-icecream', set='sandybay', tex=96, tris=90, ao=0.5, view=(15, 25))
def _():
    r, h = 0.07, 0.115; L = lab(svg('c_ice', 1300, 330, f"""<rect width="1300" height="330" fill="#f6ecd2"/><rect width="1300" height="46" fill="#5a2a1a"/><rect y="290" width="1300" height="40" fill="#5a2a1a"/>{T(650, 160, 110, 'Lobster', 400, '#5a2a1a')('Vanilla')}{T(650, 250, 74, 'Oswald', 700, '#a4531c')('ICE CREAM')}<g transform="translate(330 170)"><circle r="62" fill="#fff8e2" stroke="#d9c79a" stroke-width="6"/><circle cx="66" cy="16" r="54" fill="#fff4d6" stroke="#d9c79a" stroke-width="6"/></g><g transform="translate(910 170)"><circle r="62" fill="#fff8e2" stroke="#d9c79a" stroke-width="6"/><path d="M40 70 L70 -80" stroke="#5a2a1a" stroke-width="12"/></g>"""), 0.35); lid = mat('lidc', make=lambda n: (lambda x, y, z: dict(col=n.mix('#5a2a1a', '#f1e2bd', n.mul(n.map(n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))), 0.044, 0.045, 1, 0), n.map(n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))), 0.036, 0.037))), gloss=0.4))(*n.xyz()))
    noback(turn('t', [(0, 0), (r * 0.92, 0), (r * 0.93, 0.002), (r, h - 0.014), (r + 0.003, h - 0.0135), (r + 0.003, h - 0.001), (r + 0.001, h), (r - 0.003, h), (r - 0.004, h - 0.003), (0, h - 0.003)], [(r * 0.92, 0), (r, h - 0.014), (r + 0.003, h - 0.013), (r + 0.002, h), (0, h - 0.002)], [L, lid], 80, 16, [0, 0, 0, 1, 1, 1, 1, 1, 1]), 0.8)
@thing('sb-fishfingers', set='sandybay', tex=128, tris=14, ao=0.4, view=(15, 45))
def _():      # (lying flat: its picture on top, its name along its edge)
    top = svg('c_fish', 1000, 600, f"""<rect width="1000" height="600" fill="#1e5aa8"/><path d="M0 0H1000V150 Q500 230 0 150Z" fill="#fff"/>{T(500, 130, 120, 'Fredoka', 700, '#1e5aa8')('Birds Eye')}{T(500, 300, 128, 'Archivo Black', 400, '#ffd84a')('FISH FINGERS')}<ellipse cx="560" cy="470" rx="380" ry="110" fill="#f2f6f8" stroke="#bcd0dc" stroke-width="8"/>{''.join(f'<rect x="{270 + i * 96}" y="{410 + (i % 2) * 22}" width="86" height="100" rx="14" fill="#e8952c" stroke="#a85c10" stroke-width="6" transform="rotate({-14 + i * 5} {313 + i * 96} 460)"/>' for i in range(6))}<circle cx="120" cy="450" r="92" fill="#ffd84a"/>{T(120, 440, 90, 'Archivo Black', 400, '#1e5aa8')('10')}{T(120, 500, 44, 'Oswald', 700, '#1e5aa8')('PACK')}""")
    edge = svg('c_fishe', 1000, 225, f"""<rect width="1000" height="225" fill="#1a4f94"/>{T(500, 160, 130, 'Archivo Black', 400, '#ffd84a')('FISH FINGERS')}"""); A, E_, K = lab(top, 0.4), lab(edge, 0.4), fl('#1a4f94', 0.4); b = box('b', (0.2, 0.12, 0.045), [A, E_, K], (0, 0, 0.0225), r=0.0012, seg=2); q = box('b_l', (0.2, 0.12, 0.045), [A, E_, K], (0, 0, 0.0225)); light(b, q); faces(b, lambda n, c: 0 if n.z > 0.7 else 1 if n.y < -0.7 else 2); noback(b)


# ================================================================== IN THE OVENS
@thing('sb-roasties', set='sandybay', tex=256, tris=620, ao=0.8, view=(10, 30))
def _():      # (a roasting tin of potatoes and parsnips, golden and crisp, a sprig of rosemary)
    tin_ = mat('tin', make=lambda n: dict(col=n.mix('#3c3d40', '#1d1a18', n.map(n.noise(0.03, 4), 0.4, 0.7)), gloss=0.5)); W_, D_ = 0.34, 0.17; b = box('bs', (W_ - 0.03, D_ - 0.03, 0.004), tin_, (0, 0, 0.002)); nobot(b)
    rim = lambda n, k: [(math.copysign(abs(math.cos(a)) ** k, math.cos(a)), math.copysign(abs(math.sin(a)) ** k, math.sin(a))) for a in np.linspace(0, TAU, n, endpoint=False)]
    def walls(n, nm):
        V, F = [], []
        for w, d, z in ((W_ - 0.03, D_ - 0.03, 0.002), (W_ - 0.008, D_ - 0.008, 0.03), (W_, D_, 0.031), (W_ - 0.012, D_ - 0.012, 0.0295), (W_ - 0.034, D_ - 0.034, 0.004)): V += [(x * w / 2, y * d / 2, z) for x, y in rim(n, 0.22)]
        for r in range(4):
            for i in range(n): j = (i + 1) % n; F.append((r * n + i, r * n + j, (r + 1) * n + j, (r + 1) * n + i))
        return mesh(nm, V, F, tin_, 40)
    light(walls(64, 'w'), walls(16, 'w_lo')); pot = mat('pot', make=lambda n: dict(col=n.ramp(n.add(n.mul(n.noise(0.016, 5, 0.65), 0.75), n.mul(n.noise(0.005, 3), 0.25)), [(0.28, '#8a4c12'), (0.44, '#c88424'), (0.58, '#e5ad4a'), (0.74, '#f3cd7c')]), gloss=0.55, bump=n.bump(n.noise(0.006, 5, 0.65), 0.0016))); par = mat('par', make=lambda n: dict(col=n.ramp(n.noise(0.02, 5, 0.6), [(0.3, '#8f5516'), (0.5, '#d9a24e'), (0.72, '#f0d49a')]), gloss=0.5, bump=n.bump(n.noise(0.006, 4), 0.001)))
    G = np.random.default_rng(8); L = []
    for i in range(12):
        x, y = -0.13 + (i % 6) * 0.052 + G.uniform(-1, 1) * 0.006, -0.035 + (i // 6) * 0.068 + G.uniform(-1, 1) * 0.006; o = box(f'p{i}', (0.05, 0.037, 0.034), pot, r=0.014, seg=5); sub(o, 3); puff(o, lambda P, N_: 0.0035 * noise(P, 0.02, i, 3)); q = LOW.pop(o.name); bpy.data.objects.remove(q); q = ball(f'p{i}_lo', 0.0255, pot, scale=(1.02, 0.76, 0.72), sub=2); bpy.data.objects.remove(LOW.pop(q.name)); light(o, q); place(o, (x, y, 0.022), (G.uniform(-20, 20), G.uniform(-20, 20), G.uniform(0, 180)))
    for i, (x, y, a) in enumerate(((-0.06, 0.0, 10), (0.05, -0.002, -14), (0.115, 0.01, 60))): place(tube(f'n{i}', [(-0.05, 0, 0), (0, 0, 0.003), (0.045, 0, 0)], [0.0035, 0.009, 0.013], par, 16, 5, 6, 1), (x, y, 0.041), (0, 0, a))
    ro = fl('#4c5f34', 0.15)
    for i in range(26): t = i / 26; onto(tube(f'r{i}', [(-0.02 + t * 0.06, 0.01, 0.052), (-0.016 + t * 0.06, 0.01 + (0.008 if i % 2 else -0.008), 0.055)], [0.0012, 0.0004], ro, 6, 3, 2, 1))


# ================================================================== ON THE WORKTOPS
@thing('sb-microwave', set='sandybay', tex=256, tris=140, ao=0.6, view=(20, 15))
def _():
    W_, H, D_ = 0.46, 0.27, 0.33; wh = mat('enam', make=lambda n: dict(col=n.mix('#f3f3f0', '#e4e4df', n.noise(0.08, 3)), gloss=0.6)); f = -D_ / 2; b = box('body', (W_, D_, H - 0.012), wh, (0, 0, H / 2 + 0.006), r=0.012, seg=3); noback(b)
    drw = svg('mw_door', 1000, 800, f"""<rect width="1000" height="800" fill="#f1f1ee"/><rect x="60" y="80" width="880" height="620" rx="44" fill="#17191b"/><rect x="120" y="140" width="760" height="500" rx="26" fill="#2b2a26"/><g fill="#0e0f10">{''.join(f'<circle cx="{140 + (i % 38) * 19.6 + (i // 38 % 2) * 9.8:.0f}" cy="{158 + (i // 38) * 17:.0f}" r="6"/>' for i in range(38 * 28))}</g><path d="M150 620 L420 150 H600 L330 620Z" fill="#fff" opacity=".09"/>{T(500, 762, 46, 'Montserrat', 700, '#6b6e70')('Panasonic')}""")
    pad = svg('mw_pad', 400, 1000, f"""<rect width="400" height="1000" fill="#eceae6"/><rect x="40" y="50" width="320" height="130" rx="12" fill="#101416"/>{T(200, 152, 104, 'Bebas Neue', 400, '#58e0ff')('1:58')}{''.join(f'<rect x="{46 + (i % 3) * 108}" y="{230 + (i // 3) * 92}" width="92" height="72" rx="16" fill="#fff" stroke="#b7b8b6" stroke-width="5"/>{T(92 + (i % 3) * 108, 284 + (i // 3) * 92, 50, "Oswald", 500, "#333")("123456789C0+"[i])}' for i in range(12))}<rect x="46" y="610" width="308" height="74" rx="16" fill="#d9dbd9" stroke="#b7b8b6" stroke-width="5"/>{T(200, 664, 46, 'Oswald', 500, '#333')('DEFROST')}<rect x="46" y="706" width="308" height="86" rx="16" fill="#3a9a4a"/>{T(200, 768, 54, 'Oswald', 700, '#fff')('START')}<rect x="46" y="820" width="308" height="130" rx="18" fill="#dcdcd8" stroke="#a9aaa7" stroke-width="6"/>{T(200, 905, 54, 'Oswald', 500, '#555')('OPEN')}""")
    d = box('door', (0.335, 0.016, 0.236), [lab(drw, 0.75, 1.5), wh], (-0.055, f - 0.006, H / 2 + 0.006), r=0.004, seg=3); faces(d, lambda n, c: 0 if n.y < -0.8 else 1); noback(d, 0.5); q = box('pad', (0.106, 0.014, 0.236), [lab(pad, 0.5, 1.7), wh], (0.169, f - 0.005, H / 2 + 0.006), r=0.003, seg=3); faces(q, lambda n, c: 0 if n.y < -0.8 else 1); noback(q, 0.5)
    h = tube('hnd', [(0.098, f - 0.014, 0.06), (0.098, f - 0.036, 0.075), (0.098, f - 0.036, 0.205), (0.098, f - 0.014, 0.22)], 0.0065, fl('#cfd1d1', 0.75), 14, 5, 5, 1)
    for sx in (-1, 1): nobot(cyl(f'ft{sx}', 0.014, 0.014, 0.01, fl('#222222', 0.2), (sx * 0.19, -0.13, 0), seg=24, lo=8))
    for i in range(12): onto(box(f'v{i}', (0.0012, 0.05, 0.006), fl('#8d8f8d', 0.3), (W_ / 2, 0.02, 0.09 + i * 0.011), r=0.0004, seg=1))
@thing('sb-podcoffee', set='sandybay', tex=256, tris=640, ao=0.7, view=(28, 16))
def _():      # (a black pod machine: tank at the back, the head with its lever, a cup under the spout, the drip tray)
    k = mat('blk', make=lambda n: dict(col=n.mix('#1b1c1f', '#26272b', n.noise(0.03, 3)), gloss=0.7)); k2 = fl('#101113', 0.35, grain=(0.0015, 0.0001)); st = steel(); W_ = 0.17
    base_ = box('base', (W_, 0.3, 0.035), k2, (0, 0, 0.0175), r=0.012, seg=4); nobot(base_); back = box('back', (W_, 0.15, 0.27), k, (0, 0.075, 0.155), r=0.022, seg=5, lo=2); nobot(back); hd = box('head', (W_ * 0.92, 0.2, 0.085), k, (0, -0.03, 0.247), (6, 0, 0), r=0.03, seg=6, lo=2)
    lv = tube('lev', [(-0.062, -0.02, 0.282), (-0.056, -0.09, 0.297), (0, -0.128, 0.298), (0.056, -0.09, 0.297), (0.062, -0.02, 0.282)], 0.0075, st, 14, 6, 8, 2, flat=0.6); cyl('sp', 0.026, 0.021, 0.03, k2, (0, -0.075, 0.18), seg=40, lo=12, bevel=0.003); [cyl(f'nz{s}', 0.0045, 0.0055, 0.018, st, (s * 0.011, -0.075, 0.164), seg=16, lo=6) for s in (-1, 1)]
    tr = box('tray', (0.13, 0.13, 0.012), k2, (0, -0.083, 0.04), r=0.004, seg=3); nobot(tr); [onto(box(f'g{i}', (0.106, 0.0042, 0.003), fl('#8d9195', 0.6, True), (0, -0.135 + i * 0.0115, 0.0465), r=0.001, seg=1)) for i in range(10)]
    w = china('#f7f6f2'); cf = mat('crema', make=lambda n: (lambda x, y, z: dict(col=n.ramp(n.add(n.mul(n.map(n.math('SQRT', n.add(n.mul(x, x), n.mul(n.add(y, 0.08), n.add(y, 0.08)))), 0, 0.026, 0, 1, False), 0.7), n.mul(n.noise(0.006, 4), 0.4)), [(0.35, '#6b3a16'), (0.6, '#a86a30'), (0.9, '#c99456')]), gloss=0.6))(*n.xyz())); c = turn('cup', [(0, 0.001), (0.017, 0), (0.018, 0.002), (0.0285, 0.024), (0.031, 0.056), (0.0302, 0.057), (0.0292, 0.056), (0.028, 0.049), (0, 0.049)], [(0.017, 0), (0.0285, 0.024), (0.031, 0.056), (0.029, 0.056), (0.028, 0.049), (0, 0.049)], [w, cf], 56, 14, [0] * 7 + [1]); lows(c).data.polygons.foreach_set('material_index', [0] * len(lows(c).data.polygons)); nobot(c); H = tube('ch', [(0.028, 0, 0.047), (0.044, 0, 0.044), (0.044, 0, 0.022), (0.026, 0, 0.018)], 0.0035, w, 12, 5, 6, 1)
    for q in (c, H): place(q, (0, 0, 0.0475), (0, 0, 25)); place(q, (0, -0.08, 0))
    for i, (x, col) in enumerate(((-0.045, '#e8e8e6'), (0.0, '#58c8ff'), (0.045, '#e8e8e6'))): onto(cyl(f'bt{i}', 0.0085, 0.0085, 0.004, fl('#3a3c40', 0.6), (x, -0.058, 0.2905), (6, 0, 0), seg=28), cyl(f'bl{i}', 0.003, 0.003, 0.0052, fl(col, 0.4), (x, -0.058, 0.2905), (6, 0, 0), seg=16))
    tk = mat('tank', make=lambda n: dict(col=n.mix('#5a6a72', '#33414a', n.map(n.xyz()[2], 0.2, 0.21)), gloss=0.9)); t = box('tank', (W_ * 0.9, 0.05, 0.2), tk, (0, 0.128, 0.16), r=0.015, seg=4); onto(t)
    onto(*[text('tx', 'BOSCH', 0.016, 0.0006, st, (0, -0.1335, 0.243), (84, 0, 0))])
@thing('sb-fruit', set='sandybay', tex=256, tris=1250, ao=0.7, view=(20, 30))
def _():      # (a chrome wire bowl: bananas over the top, red and green apples, satsumas)
    st = steel('#cdd0d3', 0.85); prof = [(0.062, 0.006), (0.095, 0.02), (0.122, 0.055), (0.138, 0.098)]
    for i, (r, z) in enumerate(prof): light(torus(f'r{i}', r, 0.0022 if i < 3 else 0.0032, st, (0, 0, z), seg=72, side=8, lo=(20, 3)), torus(f'r{i}q', r, 0.0026 if i < 3 else 0.0036, st, (0, 0, z), seg=20, side=3, lo=(3, 3)))
    for i in range(18): a = i / 18 * TAU; P = [(math.cos(a) * r, math.sin(a) * r, z) for r, z in prof]; light(_tube(f'w{i}', curve(P, 5), [0.0016] * (3 * 5 + 1), st, 8), _tube(f'w{i}_lo', P, [0.002] * 4, st, 3, False, None, False))
    ban = mat('ban', make=lambda n: (lambda u: dict(col=n.mix(n.mix(n.ramp(n.noise(0.03, 4), [(0.3, '#e9bf26'), (0.7, '#f6d84a')]), '#7a5a1a', n.map(n.voronoi(0.011), 0.02, 0.1, 0.7, 0)), '#5a4318', n.add(n.map(u, 0.03, 0.05, 1, 0), n.map(u, 0.965, 0.98))), gloss=0.35))(n.xyz(n.uv())[0]))
    for i in range(4):
        a0 = -0.95 + i * 0.05; P = [(0.092 * math.sin(t) * 1.02, 0, 0.092 * math.cos(t)) for t in np.linspace(-1.1, 1.05, 7)]; o = tube(f'b{i}', P, [0.0045, 0.0125, 0.0165, 0.0175, 0.0165, 0.012, 0.004], ban, 5 * 4, 6, 8, 1); place(o, rot=(68 - i * 7, 0, 0)); place(o, (0.012, 0.018 - i * 0.031 + 0.03, 0.082 + (0.012 if 0 < i < 3 else 0)), (0, 0, -8 + i * 5))
    def fruit(nm, r, m, at, k, stalk):
        P = [(0, -0.8 * r)] + [(math.sin(t) * r, -math.cos(t) * r * k) for t in np.linspace(0.3, math.pi - 0.42, 14)] + [(r * 0.16, r * k * 0.8), (0, r * k * 0.7)]; o = lathe(nm, P, m, 48, None, 180); q = lathe(nm + 'q', [(0, -0.85 * r * k)] + [(math.sin(t) * r, -math.cos(t) * r * k) for t in (0.75, 1.55, 2.3)] + [(0, r * k * 0.78)], m, 9, None, 180); light(o, q); G = np.random.default_rng(len(nm) + int(at[0] * 1e4) % 97); rt = (G.uniform(-28, 28), G.uniform(-28, 28), 0); s_ = onto(tube(nm + 's', [(0, 0, r * k * 0.66), (0.002, 0, r * k * 1.02), (0.005, 0, r * k * 1.22)], [0.0016, 0.0014, 0.0019], stalk, 8, 4, 4, 1)); [place(z, at, rt) for z in (o, s_)]
    red = mat('ared', make=lambda n: dict(col=n.mix(n.ramp(n.noise(0.02, 5, 0.65, at=n.scale(n.obj(), (1.6, 1.6, 0.4))), [(0.35, '#a3121c'), (0.55, '#c4242a'), (0.74, '#dfa04a')]), '#f2dc9a', n.map(n.voronoi(0.004), 0.05, 0.12, 0.35, 0)), gloss=0.75)); grn = mat('agrn', make=lambda n: dict(col=n.mix(n.ramp(n.noise(0.03, 4), [(0.35, '#6fa52a'), (0.65, '#9cc84a')]), '#e2efb4', n.map(n.voronoi(0.0045), 0.05, 0.12, 0.5, 0)), gloss=0.75)); sat = mat('sat', make=lambda n: dict(col=n.mix('#ee7a16', '#f79a34', n.noise(0.025, 3)), gloss=0.5, bump=n.bump(n.voronoi(0.0021), 0.0004))); sk = fl('#4a3418', 0.1)
    for i, (x, y, z, c) in enumerate(((-0.062, -0.052, 0.058, 'r'), (0.03, -0.075, 0.058, 'g'), (0.082, -0.01, 0.062, 'r'), (-0.09, 0.03, 0.066, 'g'), (-0.02, -0.03, 0.05, 's'), (0.03, 0.055, 0.055, 'r'))): fruit(f'a{i}', 0.0375, {'r': red, 'g': grn, 's': sat}[c], (x, y, z), 0.93, sk)
    for i, (x, y, z) in enumerate(((-0.02, -0.092, 0.072), (0.076, -0.062, 0.082), (-0.035, 0.078, 0.07))): fruit(f's{i}', 0.0285, sat, (x, y, z), 0.8, fl('#4c6a24', 0.2))
@thing('sb-sink', set='sandybay', tex=256, tris=330, ao=0.75, cage=0.012, view=(15, 40))
def _():      # (stainless, let into the worktop: its rim stands on it, the bowl hangs 17 cm below, a ribbed drainer on the right. z = 0 is the bowl's underside)
    st = mat('brush', make=lambda n: dict(col=n.mix('#b9bdc0', '#d4d7d9', n.noise(0.004, 3, at=n.scale(n.obj(), (0.08, 1, 1)))), gloss=n.map(n.noise(0.03, 4), 0.3, 0.7, 0.75, 0.5), metal=True)); D0 = 0.17; W_, D_ = 0.9, 0.47; bx, by, bw, bd = -0.2, -0.0525, 0.45, 0.305      # (the bowl's middle, its size)
    def loop(w, d, r, z, n, cx=0, cy=0):
        out = []
        for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)): out += [(cx + sx * (w / 2 - r) + math.cos(math.radians(a0 + 90 * i / n)) * r, cy + sy * (d / 2 - r) + math.sin(math.radians(a0 + 90 * i / n)) * r, z) for i in range(n + 1)]
        return out
    def make_(n, fine, nm):
        V, F = [], []; R_ = []
        def ring(L): R_.append((len(V), len(L))); V.extend(L)
        ring(loop(W_, D_, 0.02, D0 + 0.0, n)); ring(loop(W_ - 0.004, D_ - 0.004, 0.018, D0 + 0.0035, n)); ring(loop(W_ - 0.018, D_ - 0.018, 0.014, D0 + 0.0035, n)); ring(loop(W_ - 0.024, D_ - 0.024, 0.012, D0 + 0.0016, n))
        def band(a, b):
            (i0, m), (i1, _) = R_[a], R_[b]
            for i in range(m): j = (i + 1) % m; F.append((i0 + i, i0 + j, i1 + j, i1 + i))
        for q in range(3): band(q, q + 1)
        ring(loop(bw + 0.012, bd + 0.012, 0.056, D0 + 0.0016, n, bx, by)); bowl = [(1, 0.05, D0 - 0.004)] + ([(0.985, 0.05, D0 - 0.06), (0.97, 0.048, D0 - 0.125), (0.945, 0.044, D0 - 0.15), (0.9, 0.04, D0 - 0.163), (0.82, 0.03, D0 - 0.169)] if fine else [(0.965, 0.045, D0 - 0.14), (0.86, 0.03, D0 - 0.168)])
        for k, r, z in bowl: ring(loop(bw * k, bd * (1 - (1 - k) * 1.3), r, z, n, bx, by))
        for q in range(4, len(R_) - 1): band(q, q + 1)
        i0, m = R_[-1]; F.append([i0 + i for i in range(m)]); a, b = R_[3], R_[4]      # (the flat between the rim and the bowl)
        me = mesh(nm, V, F, st, None); bm = bmesh.new(); bm.from_mesh(me.data); bm.verts.ensure_lookup_table(); E = []
        for (s0, c) in (a, b):
            for i in range(c): v0, v1 = bm.verts[s0 + i], bm.verts[s0 + (i + 1) % c]; e = bm.edges.get((v0, v1)); E.append(e)
        bmesh.ops.triangle_fill(bm, use_beauty=True, edges=[e for e in E if e]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); up_ = sum(f.normal.z * f.calc_area() for f in bm.faces); up_ < 0 and bmesh.ops.reverse_faces(bm, faces=bm.faces); bm.to_mesh(me.data); bm.free(); shade(me, 32); return me
    o = make_(10, True, 'sink'); light(o, make_(3, False, 'sink_lo'))
    for i in range(9): y = by - 0.12 + i * 0.03; onto(box(f"rb{i}", (0.32, 0.011, 0.003), st, (0.255, y, D0 + 0.0014), r=0.0014, seg=3))
    z = D0 - 0.169; onto(cyl('dr', 0.042, 0.04, 0.002, st, (bx, by, z), seg=56, bevel=0.0008), torus('dr2', 0.036, 0.0022, st, (bx, by, z + 0.002), seg=56, side=10), cyl('dr3', 0.032, 0.032, 0.0012, fl('#3a3c3e', 0.3), (bx, by, z + 0.0014), seg=48)); [onto(cyl(f'dh{i}', 0.0042, 0.0042, 0.001, fl('#0c0d0e', 0.1), (bx + math.cos(i * TAU / 8) * 0.021, by + math.sin(i * TAU / 8) * 0.021, z + 0.0022), seg=14)) for i in range(8)]; onto(cyl('dc', 0.006, 0.005, 0.0025, st, (bx, by, z + 0.002), seg=20))
    [onto(cyl(f'of{i}', 0.0035, 0.0035, 0.004, fl('#1a1b1c', 0.1), (bx - 0.02 + i * 0.01, by + bd / 2 - 0.004, D0 - 0.04), (90, 0, 0), seg=12)) for i in range(5)]
@thing('sb-tap', set='sandybay', tex=96, tris=420, ao=0.6, view=(30, 12), origin=(0, 0, 0))
def _():      # (matt black swan-neck mixer, its spout towards us)
    k = mat('mblk', make=lambda n: dict(col=n.mix('#1a1b1d', '#2a2b2e', n.map(n.noise(0.02, 3), 0.5, 0.8)), gloss=0.55)); st = steel('#8d9092', 0.6)
    nobot(turn('ft', [(0, 0), (0.0275, 0), (0.0285, 0.0015), (0.0285, 0.007), (0.027, 0.0085), (0.0215, 0.009), (0.021, 0.052), (0.02, 0.055), (0.0142, 0.056)], [(0.0285, 0), (0.0275, 0.008), (0.021, 0.01), (0.0205, 0.055), (0.0142, 0.056)], k, 56, 12))
    arc = [(0, 0, 0.05), (0, 0, 0.2), (0, 0, 0.34)] + [(0, -0.09 + math.cos(t) * 0.09, 0.34 + math.sin(t) * 0.09) for t in np.linspace(0.35, math.pi, 8)] + [(0, -0.18, 0.3), (0, -0.18, 0.268)]; hi = _tube('neck', curve(arc, 6), [0.0135] * ((len(arc) - 1) * 6 + 1), k, 24); lo = _tube('neck_lo', [arc[0], arc[2]] + arc[3:11] + [arc[-1]], [0.0137] * 11, k, 8); light(hi, lo)
    cyl('aer', 0.0155, 0.0155, 0.026, k, (0, -0.18, 0.256), seg=40, lo=10, bevel=0.0015); onto(cyl('ae2', 0.0115, 0.0115, 0.002, st, (0, -0.18, 0.2548), seg=30)); tube('lv0', [(0.014, 0, 0.034), (0.032, 0, 0.034)], 0.0125, k, 24, 8, 1, 1); tube('lv1', [(0.03, 0, 0.036), (0.05, -0.004, 0.066), (0.062, -0.01, 0.1)], [0.0062, 0.005, 0.0042], k, 14, 5, 6, 1)
@thing('sb-emergency', set='sandybay', tex=128, tris=460, ao=0.7, view=(0, 10))
def _():      # (three rows of wrapped sweets behind the glass, on little shelves; its front only is ever seen)
    K = ['#7a1f96', '#f2c21f', '#1f8a45', '#c4161f', '#1f7ad0', '#f2700f']; nm = 0
    for r in range(3):
        z = r * 0.06; b = box(f'sh{r}', (0.42, 0.045, 0.004), fl('#7a0c16', 0.4), (0, 0, z + 0.002)); noback(b)
        for i in range(6):
            foil = mat('w%d' % i, make=lambda n, c=K[i]: dict(col=c, gloss=0.9, bump=n.bump(n.noise(0.006, 4, 0.65), 0.0012))); x = -0.175 + i * 0.07; a = (i * 5 + r * 3) % 7 * 7 - 21; kind = (i + r) % 3
            if kind == 0: o = ball(f's{r}{i}', 0.0165, foil, scale=(1.05, 0.8, 0.9), sub=4, lo=1)
            elif kind == 1: o = box(f's{r}{i}', (0.034, 0.024, 0.026), foil, r=0.006, seg=3, lo=0)
            else: o = cyl(f's{r}{i}', 0.0145, 0.0145, 0.028, foil, (0, -0.0, -0.014), seg=32, lo=8, bevel=0.004); place(o, rot=(0, 90, 0)); place(o, (0, 0, 0))
            L = [o]
            for s in (-1, 1): f = grid(f't{r}{i}{s}', lambda U, V, s=s: (s * (0.0135 + U * 0.0165), np.sin(V * 20) * 0.0022 * U, (V - 0.5) * (0.007 + U * 0.022)), 8, 24, foil, (1, 1), 180); L.append(f)
            for q in L: noback(q, 0.55) if q is o else None; place(q, (x, 0, z + 0.021), (0, a, 0))


# ================================================================== LAMPS
def opal(name, c='#eef3f2'): return mat(name, make=lambda n: dict(col=n.mix(c, '#fffaf0', n.map(n.xyz()[2], -0.02, 0.18, 1, 0, False)), gloss=0.9))
@thing('sb-globe', set='sandybay', tex=96, tris=330, ao=0.3, view=(20, 0), origin=(0, 0, 0))
def _():      # (an opal glass globe under a brass and black gallery. z = 0 is the bottom of the globe)
    r = 0.12; g = opal('opal'); P = [(math.sin(t) * r, r - math.cos(t) * r) for t in np.linspace(0, math.pi - 0.3, 40)]; q = [(math.sin(t) * r * 1.01, r - math.cos(t) * r) for t in np.linspace(0, math.pi - 0.3, 9)]; light(lathe('gl', P, g, 72, None, 180), lathe('gl_lo', q, g, 16, None, 180)); k = fl('#1d1d1f', 0.5); b = steel('#b8924a', 0.8)
    turn('cap', [(0.037, 0.23), (0.041, 0.231), (0.041, 0.238), (0.037, 0.239), (0.036, 0.262)] + curve([(0.034, 0.268), (0.02, 0.277), (0.008, 0.281), (0.006, 0.292), (0, 0.292)], 4), [(0.041, 0.231), (0.037, 0.24), (0.035, 0.266), (0.008, 0.281), (0.005, 0.292)], [b, k], 56, 12, [0] * 3 + [1] * 20)
@thing('sb-barlamp', set='sandybay', tex=192, tris=420, ao=0.4, view=(20, -14), origin=(0, 0, 0))
def _():      # (over the dining table, along x: a black bar, three glass bowls with their bulbs. z = 0 is the bar's middle)
    k = mat('pwd', make=lambda n: dict(col=n.mix('#1e1f21', '#2b2c2f', n.noise(0.05, 3)), gloss=0.35, bump=n.bump(n.noise(0.0015, 2), 0.0001))); b = steel('#b8924a', 0.8); box('bar', (1.2, 0.1, 0.05), k, r=0.008, seg=3); [onto(box(f'ln{s}', (1.17, 0.002, 0.003), b, (0, s * 0.0502, -0.014), r=0.0008, seg=1)) for s in (-1, 1)]
    for i, x in enumerate((-0.45, 0, 0.45)):
        c = turn(f'c{i}', [(0.0, 0.034), (0.03, 0.034), (0.032, 0.032), (0.032, 0.025)], [(0, 0.034), (0.031, 0.034), (0.032, 0.025)], b, 40, 10); s_ = turn(f's{i}', [(0.03, -0.025), (0.031, -0.036), (0.034, -0.038)], [(0.031, -0.025), (0.034, -0.038)], b, 48, 12); g = turn(f'g{i}', curve([(0.034, -0.037), (0.052, -0.046), (0.06, -0.066), (0.058, -0.086)], 6) + [(0.0555, -0.0855)] + curve([(0.055, -0.07), (0.046, -0.052), (0.02, -0.046), (0, -0.045)], 3), [(0.034, -0.037), (0.055, -0.049), (0.06, -0.068), (0.057, -0.086), (0, -0.07)], opal(f'op{i}', '#f7f2e2'), 60, 14); bl = onto(ball(f'b{i}', 0.024, fl('#fff3cf', 0.8), (0, 0, -0.068), sub=4)); [place(q, (x, 0, 0)) for q in (c, s_, g, bl)]
@thing('sb-tripod', set='sandybay', tex=256, tris=900, ao=0.6, view=(24, 8), origin=(0, 0, 0))
def _():      # (a chrome spotlight on a black tripod: its reflector and bulb in front, cooling slots behind, the wing nut it tips on)
    k = mat('mblk', make=lambda n: dict(col=n.mix('#17181a', '#26272a', n.noise(0.03, 3)), gloss=0.5)); ch = steel('#c9cccf', 0.9); rf = mat('refl', make=lambda n: (lambda x, y, z: dict(col='#e9e6da', gloss=0.95, metal=True, bump=n.bump(n.voronoi(0.012), 0.0012)))(*n.xyz())); br = steel('#b8924a', 0.8); hz = 1.66
    for i in range(3): a = i * TAU / 3 - math.pi / 2 + 0.0; d = (math.cos(a), math.sin(a)); tube(f'lg{i}', [(d[0] * 0.022, d[1] * 0.022, 1.2), (d[0] * 0.37, d[1] * 0.37, 0.012)], [0.0115, 0.0095], k, 16, 6, 1, 1); ball(f'ft{i}', 0.0145, fl('#0d0d0e', 0.2), (d[0] * 0.374, d[1] * 0.374, 0.0115), (1, 1, 0.8), sub=3, lo=1); onto(torus(f'cl{i}', 0.0115, 0.002, br, (d[0] * 0.15, d[1] * 0.15, 0.775), upto((d[0] * 0.35, d[1] * 0.35, -1.19)), seg=24, side=8))
    turn('hub', [(0, 1.165), (0.03, 1.165), (0.034, 1.17), (0.034, 1.205), (0.03, 1.212), (0.016, 1.216), (0.0155, 1.46), (0.019, 1.462), (0.019, 1.49), (0, 1.492)], [(0, 1.165), (0.034, 1.168), (0.033, 1.21), (0.0155, 1.217), (0.0155, 1.46), (0.019, 1.463), (0.019, 1.49), (0, 1.492)], k, 40, 10); onto(torus('cr', 0.0165, 0.0022, br, (0, 0, 1.24), seg=36, side=8))
    yk = [(-0.155, 0, hz), (-0.152, 0, hz - 0.07), (-0.11, 0, hz - 0.135), (0, 0, hz - 0.168), (0.11, 0, hz - 0.135), (0.152, 0, hz - 0.07), (0.155, 0, hz)]; light(_tube('yoke', curve(yk, 6), [0.011] * 37, k, 14, False, 0.4), _tube('yoke_lo', yk, [0.011] * 7, k, 4, False, 0.45))
    for s in (-1, 1): cyl(f'nt{s}', 0.016, 0.013, 0.018, br, (s * 0.158, 0, hz), (0, 90 * s, 0), seg=30, lo=8, bevel=0.002)
    L = [turn('sh', curve([(0, 0.128), (0.05, 0.118), (0.1, 0.082), (0.13, 0.03), (0.138, -0.04)], 8) + [(0.146, -0.043), (0.147, -0.056), (0.143, -0.059), (0.136, -0.056)], [(0, 0.128), (0.056, 0.116), (0.108, 0.072), (0.137, 0.0), (0.139, -0.04), (0.147, -0.046), (0.146, -0.058), (0.136, -0.056)], ch, 72, 18), turn('rf', curve([(0.136, -0.055), (0.12, -0.01), (0.085, 0.03), (0.04, 0.05), (0.018, 0.053)], 6) + [(0, 0.053)], [(0.136, -0.055), (0.108, 0.01), (0.05, 0.047), (0, 0.053)], rf, 72, 18), turn('bu', curve([(0.014, 0.05), (0.016, 0.03), (0.032, 0.006), (0.034, -0.012), (0.024, -0.032), (0, -0.04)], 5), [(0.015, 0.04), (0.033, 0.0), (0.025, -0.031), (0, -0.04)], fl('#fff4d8', 0.8), 48, 10)]
    L += [onto(torus('hr', 0.112, 0.0022, k, (0, 0, 0.07), seg=64, side=8))] + [onto(box(f'sl{i}', (0.006, 0.03, 0.004), fl('#111214', 0.2), (math.cos(i * TAU / 16) * 0.08, math.sin(i * TAU / 16) * 0.08, 0.1), (0, 40, math.degrees(i * TAU / 16)), r=0.0015, seg=2)) for i in range(16)]
    for q in L: place(q, (0, 0, hz), (90 - 0, 0, 0))
    for nm in ('rf', 'bu'):
        for q in (bpy.data.objects[nm], LOW[nm]): b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(q.data); b.free()
    b = bpy.data.objects['rf']
    for q in (b, LOW['rf']):
        m = bmesh.new(); m.from_mesh(q.data); (sum(f.normal.y * f.calc_area() for f in m.faces) > 0) and bmesh.ops.reverse_faces(m, faces=m.faces); m.to_mesh(q.data); m.free()


# ================================================================== THE LOUNGE AND DINING END
@thing('sb-twigvase', set='sandybay', tex=256, tris=1500, ao=0.6, view=(20, 5), origin=(0, 0, 0))
def _():      # (the tall silver vase: black pussy willow, yellow berry twigs, a few red poppy heads)
    st = mat('ham', make=lambda n: dict(col=n.mix('#c6cacd', '#a2a7ab', n.map(n.noise(0.05, 3), 0.4, 0.8)), gloss=0.8, metal=True, bump=n.bump(n.map(n.voronoi(0.02), 0, 0.5), 0.0018)), texel=0.7); sm = steel('#d2d5d7', 0.9)
    nobot(turn('vase', [(0, 0), (0.068, 0), (0.071, 0.004), (0.073, 0.06), (0.082, 0.36), (0.089, 0.6), (0.098, 0.61), (0.101, 0.618), (0.098, 0.627), (0.088, 0.626), (0.084, 0.6), (0.0, 0.56)], [(0.07, 0), (0.08, 0.3), (0.0885, 0.602), (0.101, 0.617), (0.097, 0.628), (0.086, 0.622), (0, 0.575)], [st, sm], 72, 18, [1, 1, 1, 0, 0] + [1] * 6)); G = np.random.default_rng(11)
    bk = fl('#23201d', 0.25); tw = mat('twig', make=lambda n: dict(col=n.mix('#4a3a22', '#2c2416', n.noise(0.006, 3)), gloss=0.15)); pod = mat('pod', make=lambda n: dict(col=n.mix('#141416', '#3a383a', n.map(n.noise(0.004, 4), 0.45, 0.75)), gloss=0.3, bump=n.bump(n.noise(0.0018, 3), 0.0006)), texel=0.6); be = mat('ber', make=lambda n: dict(col=n.mix('#f0c21a', '#e09c10', n.noise(0.01, 3)), gloss=0.75), texel=0.6); red = mat('pop', make=lambda n: dict(col=n.mix('#c0141f', '#8a0c16', n.noise(0.008, 4)), gloss=0.35, bump=n.bump(n.noise(0.006, 4), 0.0008)), texel=0.8); H, Q = [], []
    for i in range(14):
        a = i * 2.4; r = 0.06 + (i % 4) * 0.05; h = 0.95 + (i % 5) * 0.12; black = i % 3 == 0; e = np.array([math.cos(a) * r * 1.5, math.sin(a) * r * 1.5, h]); b0 = np.array([math.cos(a + 2) * 0.03, math.sin(a + 2) * 0.03, 0.58]); mid = (b0 + e) / 2 + np.array([-math.sin(a), math.cos(a), 0.35]) * 0.03; P = [tuple(b0), tuple(mid), tuple(e)]
        light(_tube(f'st{i}', curve(P, 8), list(np.linspace(0.0042, 0.0018, 17)), bk if black else tw, 8), _tube(f'st{i}_lo', P, [0.0046, 0.0034, 0.0018], bk if black else tw, 3, False, None, False)); C_ = np.array(curve(P, 10))
        for j in range(7):
            t = 0.36 + j * 0.105; c = C_[int(t * 20)]; d = C_[min(20, int(t * 20) + 1)] - C_[max(0, int(t * 20) - 1)]; w = j * 2.2 + i; off = np.array([math.cos(w), math.sin(w), 0.2]) * (0.008 if black else 0.011); hi = ball(f'b{i}_{j}', 1.0, pod if black else be, sub=3); base._drop(hi); LOW.pop(hi.name, None); bpy.data.meshes; q = bpy.data.objects.new(f'b{i}_{j}q', None)
            me = bpy.data.meshes.new('oc'); B_ = bmesh.new(); bmesh.ops.create_icosphere(B_, subdivisions=1, radius=1.06); B_.to_mesh(me); B_.free(); bpy.data.objects.remove(q); q = base._link(me, f'b{i}_{j}q', pod if black else be, 180); g = q.modifiers.new('d', 'DECIMATE'); g.ratio = 0.5; bpy.context.view_layer.update(); base._apply(q); shade(q, 180)
            for z in (hi, q): place(z, scale=(0.0105, 0.0105, 0.021) if black else (0.0125, 0.0125, 0.0115)); place(z, tuple(c + off), upto(d + off * 3))
            light(hi, q)
    for i in range(4):
        a = i * 1.6 + 0.4; c = (math.cos(a) * 0.115, math.sin(a) * 0.115, 0.8 + (i % 2) * 0.06); L = [ball(f'po{i}', 0.022, red, scale=(1, 1, 0.8), sub=4)] + [ball(f'pp{i}{k}', 0.02, red, (math.cos(k * 1.257) * 0.021, math.sin(k * 1.257) * 0.021, 0.004), (1.0, 1.0, 0.55), (0, 30, math.degrees(k * 1.257)), sub=4) for k in range(5)]; q = turn(f'pl{i}', [(0, -0.017), (0.03, -0.012), (0.041, 0.006), (0.025, 0.018), (0, 0.016)], [(0, -0.017), (0.03, -0.012), (0.041, 0.006), (0.024, 0.018), (0, 0.016)], red, 10, 10); lw = lows(q); LOW.pop(q.name, None); bpy.data.objects.remove(q); o = pile(f'pf{i}', L, lw); place(o, c, (math.degrees(math.sin(a)) * -0.6, math.degrees(math.cos(a)) * 0.6, 0)); light(_tube(f'ps{i}', [(math.cos(a) * 0.03, math.sin(a) * 0.03, 0.58), c], [0.003, 0.0026], tw, 8), _tube(f'ps{i}_lo', [(math.cos(a) * 0.03, math.sin(a) * 0.03, 0.58), c], [0.003, 0.0026], tw, 3, False, None, False))
@thing('sb-foldchair', set='sandybay', tex=192, tris=460, ao=0.7, view=(28, 18), origin=(0, 0, 0))
def _():      # (a black folding chair: slatted seat, two back slats, its legs crossed and pinned. The front's -y; seat at 0.475)
    k = mat('blkw', make=lambda n: dict(col=n.mix('#1b1a1a', '#3a3530', n.map(n.noise(0.012, 5, 0.65, at=n.scale(n.obj(), (0.25, 1, 1))), 0.5, 0.75, 0, 0.7)), gloss=0.35, bump=n.bump(n.noise(0.008, 5, 0.65, at=n.scale(n.obj(), (0.12, 1, 1))), 0.0005))); st = steel('#a9adb0', 0.6)
    for i in range(6): box(f'se{i}', (0.37, 0.052, 0.018), k, (0, -0.165 + i * 0.061, 0.466), r=0.005, seg=3, lo=0)
    for s in (-1, 1): box(f'ra{s}', (0.022, 0.36, 0.028), k, (s * 0.165, -0.015, 0.444), r=0.004, seg=2, lo=0)
    for z, y in ((0.86, 0.226), (0.755, 0.2)): box(f'bk{z}', (0.37, 0.016, 0.075), k, (0, y, z), (-14, 0, 0), r=0.006, seg=3, lo=0)
    for s in (-1, 1):
        for nm, a, b, x in (('f', (-0.215, 0.012), (0.236, 0.905), 0.196), ('r', (0.215, 0.012), (-0.13, 0.452), 0.175)):
            v = Vector((0, b[0] - a[0], b[1] - a[1])); box(f'lg{nm}{s}', (0.02, 0.034, v.length), k, (s * x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), (-math.degrees(math.atan2(v.y, v.z)), 0, 0), r=0.004, seg=2, lo=0)
        onto(cyl(f'pn{s}', 0.0085, 0.0085, 0.006, st, (s * 0.2055, 0.01, 0.27), (0, 90 * s, 0), seg=24, bevel=0.002))
    for y, z, w in ((-0.155, 0.13, 0.372), (0.16, 0.085, 0.33)): cyl(f'st{y}', 0.0095, 0.0095, w, k, (-w / 2, y, z), (0, 90, 0), seg=20, lo=6)
@thing('sb-dogbed', set='sandybay', tex=384, tris=620, ao=0.7, view=(15, 38), cage=0.03)
def _():      # (Teddy's: a deep-pile grey doughnut, his name on a little tag)
    fur = lambda nm, a, b, c: mat(nm, make=lambda n: (lambda f, g: dict(col=n.ramp(n.add(n.mul(f, 0.65), n.mul(g, 0.35)), [(0.3, a), (0.5, b), (0.7, c)]), gloss=0.04, bump=n.bump(n.add(f, n.mul(g, 0.5)), 0.006)))(n.noise(0.02, 5, 0.75, distort=1.5), n.noise(0.006, 4, 0.7, distort=1.0))); A = fur('fa', '#74777d', '#9a9da2', '#c3c6ca'); B_ = fur('fb', '#8b8e94', '#aeb1b6', '#d6d8db')
    o = torus('ring', 0.3, 0.115, A, (0, 0, 0.105), seg=160, side=60, lo=(26, 9)); warp(o, lambda P: np.c_[P[:, :2] * (1 + 0.025 * np.cos(3 * np.arctan2(P[:, 1], P[:, 0]) + 1))[:, None], np.maximum(P[:, 2] * (1 + 0.05 * np.sin(2 * np.arctan2(P[:, 1], P[:, 0]))), 0.0)]); puff(o, lambda P, N_: 0.011 * noise(P, 0.045, 3, 3) + 0.0065 * np.abs(noise(P, 0.02, 7, 2)) - 0.004 * (np.abs(((np.arctan2(P[:, 1], P[:, 0]) / TAU * 10) % 1) - 0.5) > 0.46)); cut(o, lambda n, c: n.z < -0.75)
    m = grid('mid', lambda U, V: (np.cos(U * TAU) * V * 0.245, np.sin(U * TAU) * V * 0.245, 0.085 + 0.022 * np.cos(V * 1.5) - 0.012), 96, 30, B_, None, 180, True); light(m, grid('mid_lo', lambda U, V: (np.cos(U * TAU) * V * 0.245, np.sin(U * TAU) * V * 0.245, 0.085 + 0.022 * np.cos(V * 1.5) - 0.012), 16, 2, B_, None, 180, True))
    for q in (m, LOW['mid']): b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); (sum(f.normal.z for f in b.faces) < 0) and bmesh.ops.reverse_faces(b, faces=b.faces); b.to_mesh(q.data); b.free()
    puff(m, lambda P, N_: 0.009 * noise(P, 0.04, 5, 4)); t = box('tag', (0.09, 0.004, 0.034), [lab(svg('c_teddy', 500, 190, f"""<rect width="500" height="190" rx="20" fill="#f3ead6"/><rect x="12" y="12" width="476" height="166" rx="14" fill="none" stroke="#8a5a2c" stroke-width="6" stroke-dasharray="18 10"/>{T(220, 128, 110, 'Fredoka', 700, '#5a3a1c')('Teddy')}<g transform="translate(424 100)" fill="#5a3a1c"><ellipse rx="22" ry="18" cy="14"/><circle cx="-24" cy="-10" r="9"/><circle cx="-8" cy="-24" r="9"/><circle cx="10" cy="-24" r="9"/><circle cx="25" cy="-10" r="9"/></g></svg>""".replace('</svg>', '')), 0.1, 2.5), fl('#8a5a2c', 0.1)], (0.0, -0.402, 0.135), (-28, 0, 0)); faces(t, lambda n, c: 0 if n.y < -0.5 else 1)
@thing('sb-sweets', set='sandybay', tex=128, tris=260, ao=0.7, view=(10, 40))
def _():      # (four of the chocolates, left out: red, green, gold, purple, their wrappers twisted)
    for i, (c, x, y, a, kd) in enumerate((('#c8102e', -0.07, 0.012, 25, 1), ('#1f8a45', -0.022, -0.012, -30, 0), ('#e8b81f', 0.026, 0.014, 12, 2), ('#6a1a9a', 0.074, -0.01, -14, 1))):
        f = mat('f%d' % i, make=lambda n, c=c: dict(col=n.mix(c, '#ffffff', n.map(n.noise(0.004, 4), 0.6, 0.8, 0, 0.35)), gloss=0.9, bump=n.bump(n.noise(0.006, 4, 0.7), 0.0014))); o = ball(f's{i}', 0.0135, f, scale=(1.05, 0.95, 0.85), sub=4, lo=1) if kd == 0 else box(f's{i}', (0.03, 0.021, 0.019), f, r=0.0055, seg=4, lo=0) if kd == 1 else place(cyl(f's{i}', 0.0125, 0.0125, 0.026, f, (0, 0, -0.013), seg=32, lo=7, bevel=0.004), rot=(0, 90, 0)); L = [o]
        for s in (-1, 1): L.append(light(grid(f't{i}{s}', lambda U, V, s=s: (s * (0.013 + U * 0.017), (V - 0.5) * (0.006 + U * 0.024), np.sin(V * 22) * 0.0024 * U - U * 0.003), 10, 36, f, None, 180), grid(f't{i}{s}l', lambda U, V, s=s: (s * (0.013 + U * 0.017), (V - 0.5) * (0.006 + U * 0.024), np.sin(V * math.pi) * 0.003 * U - U * 0.003), 1, 2, f, None, 180)))
        for q in L: place(q, (x, y, 0.0115), (0, 0, a))
        for nm in (f't{i}-1', f't{i}1'):
            for q in (bpy.data.objects[nm], LOW[nm]): b = bmesh.new(); b.from_mesh(q.data); (sum(fc.normal.z for fc in b.faces) < 0) and bmesh.ops.reverse_faces(b, faces=b.faces); b.to_mesh(q.data); b.free()
@thing('sb-settop', set='sandybay', tex=96, tris=40, ao=0.5, view=(20, 25))
def _():      # (the telly's box: glossy black, its clock and light on, slots along the top, a flat aerial lead out the back)
    fr = svg('c_box', 960, 200, f"""<rect width="960" height="200" fill="#111214"/><rect x="0" y="92" width="960" height="5" fill="#2e3034"/><rect x="560" y="40" width="250" height="118" rx="8" fill="#0a0b0c"/>{T(685, 140, 108, 'Bebas Neue', 400, '#7fe3ff')('1:58')}<circle cx="876" cy="100" r="16" fill="#ff3a28"/><circle cx="80" cy="100" r="30" fill="none" stroke="#5b5f64" stroke-width="7"/><path d="M80 80V100" stroke="#5b5f64" stroke-width="8"/>{T(280, 124, 70, 'Montserrat', 700, '#d9dcdf')('freeview')}"""); k = fl('#141517', 0.6)
    b = box('b', (0.24, 0.16, 0.044), [lab(fr, 0.75), k], (0, 0, 0.026), r=0.004, seg=3); faces(b, lambda n, c: 0 if n.y < -0.8 else 1); noback(b); [onto(box(f's{i}', (0.0035, 0.07, 0.001), fl('#050505', 0.1), (-0.08 + i * 0.008, 0.02, 0.048), r=0.0004, seg=1)) for i in range(21)]; [nobot(cyl(f'f{x}{y}', 0.007, 0.007, 0.005, fl('#222222', 0.1), (x * 0.1, y * 0.065, 0), seg=20, lo=5)) for x in (-1, 1) for y in (-1, 1)]
    cut(b, lambda n, c: False)


# ================================================================== ON THE WALLS: radiators, sockets, switches, door handles
@thing('sb-switch-brass', set='sandybay', tex=96, tris=44, ao=0.5, view=(15, 10))
def _():      # (the kitchen's six-way plate: brushed brass, three rows of two rockers, a tiny label by each)
    p = mat('br', make=lambda n: dict(col=n.mix('#b99a55', '#8f733a', n.map(n.noise(0.0014, 3, at=n.scale(n.obj(), (0.08, 1, 1))), 0.4, 0.8, 0, 0.5)), gloss=0.65, metal=True)); b = box('pl', (0.146, 0.0105, 0.146), p, (0, 0, 0.073), r=0.003, seg=3, lo=1); cut(b, lambda n, c: n.y > 0.6)
    for i in range(6): x, z = -0.032 + (i % 2) * 0.064, 0.112 - (i // 2) * 0.039; onto(box(f'f{i}', (0.034, 0.0012, 0.0235), fl('#17130b', 0.2), (x, -0.0053, z), r=0.0004, seg=1), box(f'r{i}', (0.0315, 0.0062, 0.021), fl('#d3b56c', 0.7, True), (x, -0.0062, z), (9 if i % 3 else -9, 0, 0), r=0.0016, seg=3))
    for x in (-1, 1):
        for z in (0.012, 0.134): onto(cyl(f'sc{x}{z}', 0.003, 0.003, 0.0012, p, (x * 0.061, -0.0052, z), (90, 0, 0), seg=20, bevel=0.0004))
# ================================================================== THE LARDER RECESS AND THE HALL
@thing('sb-pedalbin', set='sandybay', tex=96, tris=330, ao=0.7, view=(20, 20), origin=(0, 0, 0))
def _():      # (brushed steel, a black hood and foot, its pedal in front)
    st = mat('bru', make=lambda n: dict(col=n.mix('#b4b8bb', '#d3d6d8', n.noise(0.004, 3, at=n.scale(n.obj(), (1, 1, 0.05)))), gloss=0.65, metal=True)); k = fl('#1c1d1f', 0.45); r = 0.13
    nobot(turn('bd', [(0, 0), (r - 0.002, 0), (r, 0.002), (r, 0.032), (r - 0.003, 0.034), (r - 0.003, 0.352), (r + 0.001, 0.354), (r + 0.001, 0.372), (r - 0.001, 0.374), (r, 0.376), (r, 0.386)] + curve([(r - 0.003, 0.392), (0.09, 0.409), (0.04, 0.418), (0, 0.42)], 4), [(r, 0), (r, 0.033), (r - 0.003, 0.034), (r - 0.003, 0.353), (r + 0.001, 0.355), (r, 0.388), (0.09, 0.409), (0, 0.42)], [st, k], 96, 22, [1] * 4 + [0] + [1] * 5 + [0] * 13)); p = box('pd', (0.085, 0.06, 0.012), k, (0, -r - 0.022, 0.02), (-8, 0, 0), r=0.005, seg=3); [onto(box(f'pr{i}', (0.065, 0.003, 0.002), fl('#3b3d40', 0.2), (0, -r - 0.04 + i * 0.008, 0.028), (-8, 0, 0), r=0.0008, seg=1)) for i in range(5)]
    H = tube('hn', [(-0.06, 0.125, 0.36), (-0.06, 0.145, 0.38), (0.06, 0.145, 0.38), (0.06, 0.125, 0.36)], 0.006, k, 10, 4, 5, 1); onto(H)
@thing('sb-carriers', set='sandybay', tex=256, tris=620, ao=0.8, view=(10, 25))
def _():      # (three carrier bags stood together, their handles flopped: blue and white, plain white, green)
    B_ = {'t': ('#2a62b8', f"""<rect width="600" height="700" fill="#f4f5f5"/>{''.join(f'<rect y="{i * 116}" width="600" height="58" fill="#2a62b8"/>' for i in range(7))}<rect x="60" y="250" width="480" height="180" fill="#f4f5f5"/>{T(300, 372, 140, 'Archivo Black', 400, '#d5202b')('TESCO')}<path d="M90 400h420" stroke="#2a62b8" stroke-width="16" stroke-dasharray="70 14"/>"""), 'w': ('#f1f1ee', f"""<rect width="600" height="700" fill="#f3f3f0"/>{T(300, 330, 200, 'Libre Baskerville', 700, '#15201b')('M&amp;S')}{T(300, 420, 60, 'Montserrat', 500, '#15201b')('FOOD')}"""), 'g': ('#5a9a2a', f"""<rect width="600" height="700" fill="#5fa32c"/>{T(300, 360, 180, 'Fredoka', 700, '#fff')('ASDA')}{T(300, 450, 56, 'Fredoka', 500, '#ffe45c')('Bag for life')}""")}
    for i, (kd, w, d, h, x, y, a) in enumerate((('t', 0.17, 0.11, 0.21, -0.03, 0.105, 8), ('w', 0.165, 0.1, 0.18, 0.03, -0.01, -14), ('g', 0.16, 0.1, 0.16, -0.02, -0.115, 12))):
        col, art = B_[kd]; path = svg('c_bag_' + kd, 600, 700, art); wr = lambda n: n.bump(n.add(n.mul(n.map(n.math('ABSOLUTE', n.add(n.noise(0.03, 4, 0.6, distort=1.2), -0.5)), 0, 0.12, 1, 0), 0.7), n.mul(n.noise(0.012, 4), 0.4)), 0.004); A = mat('A' + kd, make=lambda n, p=path: dict(col=n.img(p)[0], gloss=0.55, bump=wr(n)), texel=1.5); K = mat('K' + kd, make=lambda n, c=col: dict(col=c, gloss=0.55, bump=wr(n)))
        def shape(P, w=w, d=d, h=h, i=i): t = np.clip(P[:, 2] / h, 0, 1); Q = P.copy(); Q[:, 1] *= 1 - 0.62 * t ** 2.2; Q[:, 0] *= 1 + 0.05 * np.sin(t * 3) - 0.05 * t ** 3; Q[:, 1] += 0.008 * np.sin(P[:, 0] / w * 7 + i) * t; Q[:, 2] -= 0.018 * t ** 3 * np.cos(P[:, 0] / w * 9 + i * 2); return Q
        o = box(f'b{i}', (w, d, h), [A, K], (0, 0, h / 2), r=0.012, seg=3); q = LOW.pop(o.name); sub(q, 1); LOW[o.name] = q; sub(o, 9); warp(o, shape); puff(o, lambda P, N_: 0.0045 * noise(P, 0.05, i, 3) + 0.002 * np.abs(noise(P, 0.03, i + 5, 2))); faces(o, lambda n, c: 0 if n.y < -0.5 else 1); nobot(o); L = [o]
        for s in (-1, 1): P = [(-0.034, s * d * 0.17, h - 0.02), (-0.034, s * d * 0.2 - 0.005, h + 0.03), (-0.02, s * d * 0.36 - 0.012, h + 0.056), (0.02, s * d * 0.36 - 0.012, h + 0.052), (0.034, s * d * 0.2 - 0.005, h + 0.03), (0.034, s * d * 0.17, h - 0.02)]; L.append(ribbon(f'h{i}{s}', P, 0.017, K, (0.0, 1, 0.15), 6, 1, 0.0016))
        for z in L: place(z, (x, y, 0), (0, 0, a))
@thing('sb-hallvase', set='sandybay', tex=256, tris=1300, ao=0.6, view=(15, 12), origin=(0, 0, 0))
def _():      # (white anemones with their black eyes and sprigs of lavender in a dark ribbed vase)
    v = mat('dk', make=lambda n: dict(col=n.mix('#3b3e44', '#24262b', n.noise(0.03, 3)), gloss=0.8)); o = turn('v', [(0, 0), (0.043, 0), (0.0455, 0.004)] + curve([(0.047, 0.03), (0.056, 0.09), (0.057, 0.14), (0.05, 0.175), (0.054, 0.19)], 5) + [(0.0505, 0.19), (0.046, 0.175), (0, 0.16)], [(0.044, 0), (0.057, 0.1), (0.0505, 0.172), (0.055, 0.19), (0.049, 0.188), (0, 0.165)], v, 144, 16); puff(o, lambda P, N_: 0.0022 * np.cos(np.arctan2(P[:, 1], P[:, 0]) * 26) * (P[:, 2] > 0.008) * (P[:, 2] < 0.183) * (np.abs(N_[:, 2]) < 0.6)); nobot(o)
    pe = mat('pet', make=lambda n: (lambda a: dict(col=n.mix(n.mix('#fbf9f4', '#e6e2da', n.map(n.noise(0.0022, 3, at=n.scale(n.uv(), (0.02, 0.4, 1))), 0.4, 0.7)), '#b9b6c8', n.map(a, 0.0, 0.3, 0.7, 0)), gloss=0.15))(n.xyz(n.uv())[1])); bl = mat('eye', make=lambda n: dict(col=n.mix('#17171f', '#3a3850', n.map(n.voronoi(0.002), 0.2, 0.5, 1, 0)), gloss=0.3, bump=n.bump(n.voronoi(0.002), 0.0006))); gr = mat('stm', make=lambda n: dict(col=n.mix('#5a7a3e', '#3f5c2c', n.noise(0.01, 3)), gloss=0.2)); lv = mat('lav', make=lambda n: dict(col=n.ramp(n.noise(0.005, 3), [(0.3, '#5a4a8a'), (0.6, '#8b78bd'), (0.8, '#b3a4d8')]), gloss=0.1)); G = np.random.default_rng(3)
    def stem(nm, a, b): m_ = (np.array(a) + np.array(b)) / 2 + np.array([b[0] - a[0], b[1] - a[1], 0]) * -0.25; light(_tube(nm, curve([a, tuple(m_), b], 6), [0.0022] * 13, gr, 8), _tube(nm + '_lo', [a, tuple(m_), b], [0.0024] * 3, gr, 3, False, None, False))
    for i in range(7):
        a = i * 0.898 + 0.2; r = (0.02 if i == 6 else 0.085 + 0.03 * (i % 2)); c = (math.cos(a) * r, math.sin(a) * r, 0.31 + (0.07 if i == 6 else 0.05 * ((i * 3) % 4) / 3)); tilt = (math.cos(a) * r * 3.2, math.sin(a) * r * 3.2 - 0.12, 0.6); stem(f's{i}', (math.cos(a) * 0.02, math.sin(a) * 0.02, 0.17), c); L = []
        for ring, (n_, R_, z_) in enumerate(((6, 0.037, 0.0), (5, 0.03, 0.004))):
            for q in range(n_):
                def pf(U, V, R_=R_, z_=z_): w_ = np.sin(np.clip(V, 0, 1) ** 0.75 * math.pi * 0.93 + 0.12) * R_ * 0.52; return (U - 0.5) * 2 * w_, V * R_ * 1.02, z_ + 0.013 * V ** 2 - 0.004 * V + 0.004 * ((U - 0.5) * 2) ** 2
                o = grid(f'p{i}{ring}{q}', pf, 8, 10, pe, None, 180); base._drop(o); LOW.pop(o.name, None); L.append(place(o, rot=(0, 0, q * 360 / n_ + ring * 32)))
        L.append(ball(f'e{i}', 0.0088, bl, (0, 0, 0.0065), (1, 1, 0.75), sub=4)); L += [ball(f'd{i}{q}', 0.0013, bl, (math.cos(q / 18 * TAU) * (0.0125 + 0.0015 * (q % 2)), math.sin(q / 18 * TAU) * (0.0125 + 0.0015 * (q % 2)), 0.0078), sub=1) for q in range(18)]
        n12 = 12; V = [(0, 0, 0.012)] + [(math.sin(q / n12 * TAU) * 0.017, math.cos(q / n12 * TAU) * 0.017, 0.0065) for q in range(n12)] + [(math.sin(q / n12 * TAU) * (0.0385 if q % 2 == 0 else 0.0345), math.cos(q / n12 * TAU) * (0.0385 if q % 2 == 0 else 0.0345), 0.0125) for q in range(n12)]; F = [(0, 1 + (q + 1) % n12, 1 + q) for q in range(n12)] + [(1 + q, 1 + (q + 1) % n12, 13 + (q + 1) % n12, 13 + q) for q in range(n12)]; F += [(1 + q, 13 + q, 13 + (q + 1) % n12, 1 + (q + 1) % n12) for q in range(0)]
        lo = mesh(f'fl{i}_lo', V, F, pe, 180); b = bmesh.new(); b.from_mesh(lo.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); (sum(f.normal.z for f in b.faces) < 0) and bmesh.ops.reverse_faces(b, faces=b.faces); b.to_mesh(lo.data); b.free(); o = pile(f'fl{i}', L, lo); place(o, c, upto(tilt)); cp = ball(f'cp{i}', 0.0075, gr, scale=(1.6, 1.6, 0.8), sub=3, lo=1); place(cp, tuple(np.array(c) - np.array(tilt) / np.linalg.norm(tilt) * 0.003), upto(tilt))
    for i in range(9):
        a = i * 0.7 + 0.5; r = 0.05 + 0.055 * ((i * 5) % 7) / 7; h = 0.3 + 0.12 * ((i * 3) % 5) / 5; e = (math.cos(a) * r, math.sin(a) * r, h); stem(f'ls{i}', (math.cos(a) * 0.015, math.sin(a) * 0.015, 0.17), e); d = np.array([e[0] * 1.2, e[1] * 1.2, 0.2]); d = d / np.linalg.norm(d); o = tube(f'lv{i}', [e, tuple(np.array(e) + d * 0.03), tuple(np.array(e) + d * 0.058)], [0.0062, 0.0072, 0.0026], lv, 14, 5, 10, 1); puff(o, lambda P, N_: 0.0022 * np.sin((P @ d) * 900) * 0.6 + 0.0016 * noise(P, 0.005, i, 2))
@thing('sb-hallmirror', set='sandybay', tex=96, tris=60, ao=0.4, view=(15, 6), cage=0.01)
def _():      # (just the frame: black, moulded, a silver slip round the glass; the glass is the level's own mirror)
    k = mat('frm', make=lambda n: dict(col=n.mix('#1e1f21', '#34322f', n.noise(0.02, 4)), gloss=0.45)); W_, H = 0.6, 0.85; t = 0.045
    for nm, a, b, sz in (('t', 0, H - t / 2, (W_, 0.03, t)), ('b', 0, t / 2, (W_, 0.03, t)), ('l', -W_ / 2 + t / 2, H / 2, (t, 0.03, H - 2 * t)), ('r', W_ / 2 - t / 2, H / 2, (t, 0.03, H - 2 * t))): cut(box(nm, sz, k, (a, 0, b), r=0.008, seg=5, lo=1), lambda n, c: n.y > 0.6)
    s = steel('#c9cdd0', 0.85); [onto(box(f's{i}', sz, s, p, r=0.002, seg=2)) for i, (sz, p) in enumerate((((W_ - 2 * t + 0.012, 0.012, 0.006), (0, -0.0125, H - t + 0.002)), ((W_ - 2 * t + 0.012, 0.012, 0.006), (0, -0.0125, t - 0.002)), ((0.006, 0.012, H - 2 * t), (-W_ / 2 + t - 0.002, -0.0125, H / 2)), ((0.006, 0.012, H - 2 * t), (W_ / 2 - t + 0.002, -0.0125, H / 2))))]
@thing('sb-doorrack', set='sandybay', tex=192, tris=190, ao=0.7, view=(28, 18), origin=(0, 0, 0))
def _():      # (inside the fridge's door: its white lining, four balconies 11 cm deep with a clear lip and a chrome rail. The door's face is y = 0, the racks come out to -y)
    w = fl('#eef1f2', 0.5); lp = fl('#cfe0e6', 0.8); st = steel('#cdd1d4', 0.85); W_, H = 0.38, 1.34; b = box('ln', (W_, 0.02, H), w, (0, -0.01, H / 2), r=0.008, seg=4, lo=0); cut(b, lambda n, c: n.y > 0.6)
    for i, z in enumerate((0.03, 0.4, 0.75, 1.07)):
        d = 0.112; q = box(f'fl{i}', (W_, d - 0.018, 0.012), w, (0, -0.018 - (d - 0.018) / 2, z), r=0.003, seg=2, lo=0); noback(q, 0.6); q = box(f'lp{i}', (W_, 0.007, 0.062), lp, (0, -d + 0.0035, z + 0.03), r=0.003, seg=2, lo=0); [cut(box(f'sd{i}{s}', (0.007, d - 0.022, 0.055), w, (s * (W_ / 2 - 0.0035), -0.018 - (d - 0.022) / 2, z + 0.027), r=0.003, seg=2, lo=0), lambda n, c: n.y > 0.6) for s in (-1, 1)]
        onto(cyl(f'rl{i}', 0.003, 0.003, W_ - 0.01, st, (-W_ / 2 + 0.005, -d - 0.001, z + 0.05), (0, 90, 0), seg=16)); onto(*[box(f'g{i}{j}', (0.0025, 0.0012, 0.03), fl('#b5cdd6', 0.6), (-0.17 + j * 0.034, -d - 0.0004, z + 0.026), r=0.0004, seg=1) for j in range(11)])


def oak_(name, along=0, size=0.007): k = [1, 1, 1]; k[along] = 0.05; return mat(name, make=lambda n: (lambda v: (lambda g: dict(col=n.ramp(g, [(0.28, '#a9743c'), (0.5, '#c8955a'), (0.74, '#dcb07a')]), gloss=0.45, bump=n.bump(g, 0.0003)))(n.math('ADD', n.mul(n.noise(size, 4, 0.65, v), 0.55), n.mul(n.noise(size * 6, 2, 0.5, v, 1.2), 0.45))))(n.scale(n.obj(), tuple(k))))

@thing('sb-sidetable', set='sandybay', tex=256, tris=420, ao=0.7, view=(24, 28), origin=(0, 0, 0))
def _():      # (Nan's little round table: an oak top with a rolled edge, a black iron stem with its collars, a heavy round foot)
    w = oak_('oaktop'); k = mat('iron', make=lambda n: dict(col=n.mix('#1a1a1c', '#29292c', n.noise(0.02, 3)), gloss=0.45, bump=n.bump(n.noise(0.004, 3), 0.0002)))
    turn('top', [(0, 0.53)] + curve([(0.196, 0.53), (0.213, 0.533), (0.22, 0.542), (0.2195, 0.552), (0.213, 0.5585), (0.205, 0.56)], 5) + [(0, 0.56)], [(0, 0.531), (0.205, 0.531), (0.22, 0.543), (0.217, 0.555), (0.206, 0.56), (0, 0.56)], w, 96, 32)
    onto(torus('gv', 0.196, 0.0016, fl('#8a5c2e', 0.3), (0, 0, 0.5596), seg=96, side=6))
    turn('stem', [(0.1, 0.02), (0.045, 0.026), (0.034, 0.034), (0.034, 0.042), (0.026, 0.047), (0.0225, 0.06), (0.0225, 0.27), (0.027, 0.274), (0.0275, 0.284), (0.027, 0.294), (0.0225, 0.298), (0.0225, 0.49), (0.028, 0.498), (0.05, 0.512), (0.09, 0.519), (0.092, 0.53)],
         [(0.1, 0.019), (0.04, 0.028), (0.0225, 0.058), (0.0225, 0.268), (0.0275, 0.284), (0.0225, 0.3), (0.0225, 0.49), (0.046, 0.51), (0.092, 0.52), (0.092, 0.531)], k, 48, 12)
    nobot(turn('foot', [(0, 0), (0.138, 0), (0.143, 0.004), (0.143, 0.011), (0.136, 0.017), (0.11, 0.021), (0, 0.022)], [(0, 0), (0.143, 0.001), (0.143, 0.012), (0.11, 0.021), (0, 0.022)], k, 72, 24))

@thing('sb-plantpot', set='sandybay', tex=192, tris=300, ao=0.7, view=(20, 32), origin=(0, 0, 0))
def _():      # (the lounge fern's pot, as big as the old one: charcoal glaze, ribbed, a rolled rim, compost with bark on it, a saucer)
    g = mat('glz', make=lambda n: (lambda x, y, z: dict(col=n.mix('#2b2d31', '#3a3e44', n.map(n.noise(0.03, 4), 0.35, 0.7)), gloss=0.62))(*n.xyz())); so = mat('soil', make=lambda n: dict(col=n.ramp(n.noise(0.012, 5, 0.7), [(0.3, '#1c120b'), (0.55, '#3a281a'), (0.8, '#5a4029')]), gloss=0.12, bump=n.bump(n.noise(0.01, 5, 0.7), 0.006))); h, r = 0.294, 0.141
    P = [(0.09, 0.012), (0.106, 0.014)]
    for i in range(9): z = 0.05 + i * 0.0205; q = 0.106 + (r - 0.106) * z / h; P += [(q - 0.0012, z), (q + 0.0018, z + 0.0045), (q + 0.0018, z + 0.0125), (q - 0.0012, z + 0.017)]
    P += [(0.1385, 0.25), (0.147, 0.254), (0.15, 0.262), (0.15, 0.288), (0.1475, 0.296), (0.142, 0.298), (0.136, 0.295), (0.133, 0.286), (0.132, 0.25)]
    turn('pot', P, [(0.09, 0.012), (0.107, 0.014), (0.1385, 0.25), (0.15, 0.258), (0.15, 0.291), (0.141, 0.298), (0.133, 0.29), (0.132, 0.262)], g, 96, 22)
    o = grid('soil', lambda u, v: (-np.sin(u * TAU) * v * 0.134, -np.cos(u * TAU) * v * 0.134, 0.276 + 0.008 * (1 - v * v) + 0.003 * np.sin(u * 5 * TAU + v * 19) * v), 64, 16, so, lo=(16, 2), wrap=False); rn = random.Random(5)
    onto(*[box(f'bk{i}', (rn.uniform(0.012, 0.024), rn.uniform(0.006, 0.012), 0.005), fl(('#6b472a', '#83592f', '#52351f')[i % 3], 0.15, texel=0.6), (math.cos(i * 2.4) * 0.12 * math.sqrt((i + 0.5) / 34), math.sin(i * 2.4) * 0.12 * math.sqrt((i + 0.5) / 34), 0.2835), (rn.uniform(-20, 20), rn.uniform(-20, 20), rn.uniform(0, 180)), r=0.0015, seg=2) for i in range(34)])
    nobot(turn('sauc', [(0, 0), (0.125, 0), (0.15, 0.012), (0.155, 0.02), (0.152, 0.022), (0.144, 0.014), (0.118, 0.008), (0, 0.008)], [(0, 0), (0.125, 0), (0.155, 0.02), (0.15, 0.021), (0.12, 0.009), (0, 0.009)], g, 72, 22))


if __name__ == '__main__': make()
