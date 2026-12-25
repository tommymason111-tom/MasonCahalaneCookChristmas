def edit(f, subs):
    t=open(f).read()
    for a,b in subs: assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w').write(t)
edit('js/xmas/decor_look.js',[
 ("uniform float uT, uGlow, uDark; varying vec2 vP;","uniform float uT, uGlow, uDark, uThin; varying vec2 vP;"),
 ("mix( 1.0, r / big, 0.45 )","mix( 1.0, r / big, uThin )"),
 ("else if ( k < 4.5 ) { float s = floor( t * 14.0 ), b = rnd( floor( t * 0.55 ) + 3.0 ); on = ( b > 0.62 ? step( 0.45, rnd( s ) ) : b > 0.30 ? 0.0 : 1.0 ) * step( 0.24, rnd( ph * 17.0 ) ); }",
  "else if ( k < 4.5 ) { float g = floor( ph * 3.99 ), s = floor( t * 14.0 + g * 5.0 ), b = rnd( floor( t * 0.55 + g * 0.37 ) + g * 7.0 + 3.0 ); on = max( 0.05, ( b > 0.62 ? step( 0.45, rnd( s ) ) : b > 0.36 ? 0.0 : 1.0 ) * step( 0.2, rnd( ph * 17.0 ) ) ); }"),
 ("export function lights({ j, buf, at }, glow, box) {","export function lights({ j, buf, at }, glow, box, thin = 0.45) {"),
 ("uDark: T.uDark, uGlow: glow }, ...OVER","uDark: T.uDark, uGlow: glow, uThin: { value: thin } }, ...OVER"),
])
edit('js/xmas/park_deck.js',[
 ("K.lights(F, this.U.uGlow, g.boundingBox)","K.lights(F, this.U.uGlow, g.boundingBox, 0.86)"),
 ("U.uLitUp.value = 0.30 + 1.0 * on","U.uLitUp.value = 0.12 + 0.68 * on"),
 ("vG.x * uLitUp * ( 0.75 - 0.35 * dot( N, V ) )","vG.x * uLitUp * ( 0.30 + 1.25 * dot( N, V ) * dot( N, V ) )"),
])
edit('tools/decor/park.py',[
 ("""        for a in (-r, 0, r):
            for b in (-r, 0, r):""","""        g = s.g['clear']; i, j = (x + s.w + 3) * 2, (z - 4) * 4; a, b = int(i), int(j)
        if not (0 <= a < len(g[0]) - 1 and 0 <= b < len(g) - 1): return False
        if (g[b][a] * (1 - i + a) + g[b][a + 1] * (i - a)) * (1 - j + b) + (g[b + 1][a] * (1 - i + a) + g[b + 1][a + 1] * (i - a)) * (j - b) + .20 < r: return False      # (hedges, fences, walls: how much room there is)
        for a in (-r, 0, r):
            for b in (-r, 0, r):"""),
 ("d = abs(a - x) + abs(b - (z or 5.6)) * 1.2;","d = abs(a - x) + abs(b - (z or 5.6)) * 1.2 + (2.5 if any(abs(a - q[0]) < max(q[2], q[3]) / 2 and q[1] > b and q[4] < 1.2 and abs(math.sin(q[5])) > .7 and q[3] > 2 for q in s.g['sol']) else 0);"),
 ("(a, 3.7), ((a + b) / 2, 1.2), 10, hue=C7, kind=1, per=4.5); roofline(h, ((a + b) / 2, 1.2), (b, 3.7), 10, hue=C7, kind=1, per=4.5)","(a, 3.7), ((a + b) / 2, 1.2), 10, hue=C7, kind=1, per=3.4); roofline(h, ((a + b) / 2, 1.2), (b, 3.7), 10, hue=C7, kind=1, per=3.4)"),
 ("    for i in range(4): stood(h, h.path + w * (1.05 + i * .8), .12, lambda: cane(1.05, s=w), 7.0, name='cane'); stood(","    for i in range(4): i < 2 and stood(h, h.path + w * (1.05 + i * .8), .12, lambda: cane(1.05, s=w), 7.0, name='cane'); stood("),
 ("D.blob(k * r, k * ry, seg=14, col=SNOW, kind=LIT, gloss=lit * g)","D.blob(k * r, k * ry, seg=16, col=SNOW, kind=LIT, gloss=lit * g)"),
])
