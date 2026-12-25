S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
p=S+'/t/title/index.html'; t=open(p).read()
def r(a,b,n=1):
    global t; assert t.count(a)==n,(t.count(a),a[:70]); t=t.replace(a,b)
def span(a,b,new):
    global t; assert t.count(a)==1,(t.count(a),a[:60]); i=t.index(a); j=t.index(b,i); t=t[:i]+new+t[j:]
span("    .foil { position: relative;", "    /* a red satin ribbon with gold edges */", '''    .foil { position: relative; z-index: 0; display: inline-block; padding: 0.02em 0.06em 0.10em; color: #8a5510; text-shadow: 0 -0.012em 0 #fff2c4, 0.010em 0 0 #c98a26, -0.010em 0 0 #ffe7a6, 0 0.014em 0 #a86c18, 0 0.028em 0 #8a5510, 0 0.042em 0 #6e400a, 0 0.056em 0 #532e06, 0 0.10em 0.06em rgba(4,6,20,0.65), 0 0.16em 0.30em rgba(4,6,20,0.60); }
    .foil::after { content: attr(data-t); position: absolute; inset: 0; padding: inherit; color: transparent; text-shadow: none; -webkit-background-clip: text; background-clip: text; background-color: #e8b14a; background-size: 100% 100%, 5.6em auto; background-image: linear-gradient(180deg, rgba(255,250,224,0.80) 12%, rgba(255,240,190,0.30) 42%, rgba(120,62,0,0.10) 58%, rgba(110,52,0,0.42) 92%), url(./assets/title/leaf.webp); }
''')
r("    #sc-title { justify-content: space-between; }", "    #sc-title { padding-top: calc(env(safe-area-inset-top) + 84px); } #sc-title .title-wrap { margin-bottom: auto; }")
r("top: calc(env(safe-area-inset-top) + 48px); right: calc(env(safe-area-inset-right) + 12px);", "top: calc(env(safe-area-inset-top) + 28px); right: calc(env(safe-area-inset-right) + 12px);")
r("#sc-title { --col: clamp(300px, 38vw, 620px); width: 100%;", "#sc-title { --col: clamp(300px, 38vw, 620px); width: 100%; padding-top: calc(env(safe-area-inset-top) + 50px);")
r("#sc-title .panel.card { padding: 14px calc(var(--col) * 0.07) 0; }", "#sc-title .title-wrap { margin-bottom: 18px; } #sc-title .panel.card { padding: 14px calc(var(--col) * 0.07) 0; }")
# the snow: flakes here and there instead of in rows (same three layers, same fall)
span("    #snowfx .s1 {", "    #snowfx b {", '''    #snowfx .s1 { background: url(./assets/title/flakes_far.webp) 0 0 / 360px 720px; animation-duration: 15s; } #snowfx .s2 { background: url(./assets/title/flakes_mid.webp) 90px 0 / 360px 720px; animation-duration: 10.5s; } #snowfx .s3 { background: url(./assets/title/flakes_near.webp) 200px 0 / 360px 720px; animation-duration: 6.5s; }
''')
open(p,'w').write(t)
p=S+'/t/title/tools/hall/titleout.py'; t=open(p).read()
r("f = ROOT + '/index.html'; t = ", '''# the snow that falls in front: three tiles of flakes, 360 x 720, no two alike and never in rows (the edges join up)
for n, k, lo, hi, soft, al, seed in (('far', 46, 0.7, 1.5, 0.45, 0.85, 3), ('mid', 17, 1.3, 2.5, 0.55, 0.85, 7), ('near', 6, 2.8, 5.2, 1.3, 0.62, 12)):
    r = np.random.default_rng(seed); W, H = 720, 1440; a = np.zeros((H, W), 'f4'); Y, X = np.mgrid[0:H, 0:W]; pts = []
    while len(pts) < k:      # (kept apart from one another)
        q = r.random(2) * (W, H); d = min([9e9] + [math.hypot(min(abs(q[0] - p[0]), W - abs(q[0] - p[0])), min(abs(q[1] - p[1]), H - abs(q[1] - p[1]))) for p in pts])
        if d > 0.55 * math.sqrt(W * H / k): pts.append(q)
    for q in pts:
        R = 2 * r.uniform(lo, hi); dx = np.abs(X - q[0]); dx = np.minimum(dx, W - dx); dy = np.abs(Y - q[1]); dy = np.minimum(dy, H - dy); an = np.arctan2(dy, dx); d = np.hypot(dx, dy) / (R * (1 + 0.12 * np.sin(an * 3 + r.random() * 6))); a = np.maximum(a, al * r.uniform(0.6, 1.0) * np.clip((1 + soft * 0.5 - d) / (soft + 0.25), 0, 1) ** 1.4)
    save(Image.fromarray(np.concatenate([np.full((H, W, 3), 255, 'u1'), (a * 255).astype('u1')[..., None]], -1), 'RGBA'), 'flakes_' + n, 60)
f = ROOT + '/index.html'; t = ''')
r("R = 30 if sh == 'tall' else 13", "R = 25 if sh == 'tall' else 11")
open(p,'w').write(t)
