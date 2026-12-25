import sys
p='js/xmas/vrcards.js'; t=open(p).read()
def r(a,b,n=1):
    global t; assert t.count(a)==n,(t.count(a),a[:90]); t=t.replace(a,b)
# the shader: painted ones warmed to sit in the room, real ones as they are, and one over the other while they change
i=t.index("const LOOK = {"); j=t.index("let SH = null; const shadowMat")
t=t[:i]+r'''// (how: 1 for a real one (its light's in it already), and how glossy it is. over: a change from one picture to another, 0 to 1)
const LOOK = {
  vertexShader: `attribute vec2 edge; varying vec2 vU, vE; varying vec3 vN, vV; void main() { vU = uv; vE = edge; vN = normal; vV = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D map, was, env; uniform vec2 dot1, shift, how, had; uniform float over; uniform mat4 modelMatrix; varying vec2 vU, vE; varying vec3 vN, vV; ${SEEN}
vec3 shown(vec4 t, float above, vec2 how) { float flat_ = 1.0 - max(vE.x, vE.y), up = (above - t.a) * flat_ * (1.0 - how.x);      // (how much higher it is a dot nearer the light, which is above and a bit to the right)
  float foil = max(vE.x, smoothstep(0.80, 0.58, t.a) * flat_); vec2 b = (vU - 0.5) * flat_; vec3 v = normalize(vV), n = normalize(vN + vec3(b.x * 0.16, b.y * -0.12, 0.0) + vec3(0.35, 0.9, 0.0) * -up * (0.7 + foil * 0.6)), w = normalize(mat3(modelMatrix) * n), e = seen(normalize(mat3(modelMatrix) * reflect(-v, n)), mix(4.5 - how.y * 2.0, 0.4, foil));
  float real = how.x * flat_, l = mix(0.96 + 0.30 * w.y + 0.10 * w.x + 0.06 * w.z, 0.985 + 0.16 * w.y + 0.05 * w.x, real); vec3 c = mix(t.rgb, vec3(0.80, 0.68, 0.50), vE.y) * mix(vec3(0.83, 0.71, 0.58), vec3(1.0), real) * (l - up * 1.7) + e * (0.012 + how.y * (0.035 + 0.55 * pow(1.0 - max(dot(n, v), 0.0), 3.0))), au = mix(t.rgb, vec3(0.80, 0.50, 0.14), vE.x);
  return mix(c, mix(au * (0.20 + e * 2.0) + e * e * 0.14, t.rgb * (0.66 + e * 0.85) + e * e * 0.07, real), foil); }
void main() { vec3 c = shown(texture2D(map, vU), texture2D(map, vU + dot1).a, how); if (over < 1.0) c = mix(shown(texture2D(was, vU), texture2D(was, vU + dot1).a, had), c, over);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}` };
// (its picture can be changed for another the same size: .map, or .change for one that comes up over the other)
function cardMat(tex) {
  hallway(); const d = new THREE.Vector2(), u = { map: { value: null }, was: { value: null }, env: ENV, shift: SHIFT, dot1: { value: d }, how: { value: new THREE.Vector2() }, had: { value: new THREE.Vector2() }, over: { value: 1 } }, m = new THREE.ShaderMaterial({ ...LOOK, uniforms: u, toneMapped: false }); m.name = 'card';
  Object.defineProperties(m, { map: { get: () => u.map.value, set: (t) => { u.map.value = t; u.over.value = 1; u.was.value = null; if (t && t.image) { d.set(0.5 / t.image.width, 1.35 / t.image.height); u.how.value.set(t.lit ? 1 : 0, t.gloss || 0); } }, enumerable: false }, emissiveMap: { get: () => null, set: () => {} } });
  m.change = (t) => { const old = u.map.value, h = u.how.value.clone(); m.map = t; u.was.value = old; u.had.value.copy(h); u.over.value = 0; }; m.on = (dt) => { if (u.over.value < 1) u.over.value = Math.min(1, u.over.value + dt / 0.9); if (u.over.value >= 1) u.was.value = null; return u.over.value >= 1; }; m.map = tex; return m;
}
'''+t[j:]
# the real pictures
r("// ---- solid things to hang them on\n",r'''// ---- THE REAL ONES (assets/menu/cards/*.webp): each card modelled in thick board, cloth, foil and oak, hung in the same hallway, lit by its lamps and photographed straight on (tools/cards).
// Nothing waits for them: what's painted above shows till they've come, and stays if they don't. Their see-through part says where they're gold (0.5), as the painted ones' does
const REAL = new Map(), KEPT = new Map(), SNAPS = ['tommy', 'charli', 'joan', 'karen', 'paul', 'lisa', 'michael', 'sophie', 'jimmy'], DRAWN_ON = ['print', 'bokeh', 'hangry', 'fling', 'roam']; let asked = null;
export const got = (...n) => n.every(k => REAL.has(k));
export const fetchReal = () => asked || (asked = (async () => { for (const n of ['play', 'banner_start', 'help', 'comfort', 'book', 'print', 'bokeh', 'banner_who', 'back', 'sandybay', 'tewkes', 'banner_house', 'hangry', 'fling', 'roam', 'banner_what', 'howback', 'hownext']) try { const f = await fetch(`./assets/menu/cards/${n}.webp`); if (f.ok) REAL.set(n, await createImageBitmap(await f.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...(DRAWN_ON.includes(n) ? {} : { imageOrientation: 'flipY' }) })); } catch (e) {} })());
const lit = (t, gloss = 0) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.lit = 1; t.gloss = gloss; return t; };
export function real(n) { let t = KEPT.get(n); if (!t) { t = lit(new THREE.Texture(REAL.get(n))); t.flipY = false; t.needsUpdate = true; KEPT.set(n, t); } return t; }
const sheetOf = (n, w, h, draw, gloss) => { const b = REAL.get(n), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0); g.scale(b.width / w / 1000, b.height / h / 1000); draw(g, w * 1000, h * 1000); return lit(new THREE.CanvasTexture(c), gloss); };
const PEN = '#3a1d14';
// a game's: the few words under its name written on, which change
export const written = (it, w, h, off) => (it.sub || off ? sheetOf(it.id, w, h, (g, W, H) => { const ph = (H - 22) * 0.67, n = (H - 22) * 0.33; if (off) { g.fillStyle = 'rgba(214,196,170,0.62)'; rr(g, 13, 13, W - 26, ph, 3); g.fill(); } g.fillStyle = '#5b3a29'; fit(g, off || it.sub, W / 2, 13 + ph + n * 0.82, (W - 26) * 0.96, n * 0.27, TEXT, 600); }) : real(it.id));
// somebody's photo: glossy, with a white border and their name in pen. It was taken in this hallway: the tree and its lights are a long way out of focus behind them, in their own colour. hot: their little joke's on it too
export const snap = (it, w, h, hot) => sheetOf('print', w, h, (g, W, H) => {
  const x = 13, y = 13, ww = W - 26, hh = H - 22, n = hh * 0.27, ph = hh - n, i = SNAPS.indexOf(it.id), b = REAL.get('bokeh'), q = b.width / 3, k = ww / ph, cw = k > 1 ? q - 4 : (q - 4) * k, ch = k > 1 ? (q - 4) / k : q - 4; g.save(); rr(g, x, y, ww, ph, 1.2); g.clip(); g.drawImage(b, (i % 3) * q + (q - cw) / 2, Math.floor(i / 3) * q + (q - ch) / 2, cw, ch, x, y, ww, ph);
  if (it.img) { const s = Math.min(ww * 1.02, ph * 1.02); g.drawImage(it.img, x + (ww - s) / 2, y + ph - s, s, s); } g.globalCompositeOperation = 'multiply'; g.fillStyle = '#fff0da'; g.fillRect(x, y, ww, ph); g.restore(); g.strokeStyle = 'rgba(70,40,20,0.35)'; g.lineWidth = 0.5; rr(g, x, y, ww, ph, 1.2); g.stroke();
  const sub = hot && it.sub; g.save(); g.translate(x + ww / 2, y + ph + n * (sub ? 0.40 : 0.56)); g.rotate(-0.018 + (i % 3) * 0.012); g.fillStyle = hot ? '#a3142a' : PEN; fit(g, it.name, 0, 0, ww * 0.94, n * (sub ? 0.62 : 0.82), TITLE, 700); g.restore(); if (sub) { g.fillStyle = '#5b3a29'; fit(g, it.sub, x + ww / 2, y + ph + n * 0.84, ww, n * 0.32, TEXT, 600); } }, 1);

// ---- solid things to hang them on
''')
# a photo, thin and curled
r("// a piece of card with a picture on its front (painted by print)",r'''// A PHOTO: thin, and curled a little from hanging up, its bottom coming forward and the corners most
function curled(w, h, T = 0.0011) {
  const nx = 6, ny = 9, P = [], N = [], U = [], E = [], I = [], z = (u, v) => 0.0022 + 0.012 * v ** 2.2 + 0.0055 * u * u * v * v, add = (u, v, back, n, cut) => { P.push(u * w / 2, (0.5 - v) * h, z(u, v) - (back ? T : 0)); N.push(...n); U.push(u / 2 + 0.5, 1 - v); E.push(0, cut); return P.length / 3 - 1; }, nrm = (u, v, s) => { const a = -(0.0110 * u * v * v) / (w / 2), b = (0.0264 * v ** 1.2 + 0.011 * u * u * v) / h, l = Math.hypot(a, b, 1) * s; return [a / l, b / l, 1 / l]; };
  for (const s of [1, -1]) { const st = P.length / 3; for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) add(x / nx * 2 - 1, y / ny, s < 0, nrm(x / nx * 2 - 1, y / ny, s), s < 0 ? 1 : 0); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = st + y * (nx + 1) + x, b = a + nx + 1; s > 0 ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, a + 1, b + 1, b); } }
  const side = (n, at, dir) => { const st = P.length / 3; for (let i = 0; i <= n; i++) { const [u, v] = at(i / n); add(u, v, 0, dir, 1); add(u, v, 1, dir, 1); } for (let i = 0; i < n; i++) { const a = st + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }; side(ny, k => [-1, 1 - k], [-1, 0, 0]); side(ny, k => [1, k], [1, 0, 0]); side(nx, k => [1 - 2 * k, 1], [0, -1, 0]); side(nx, k => [2 * k - 1, 0], [0, 1, 0]);
  const g = new THREE.BufferGeometry(); for (const [k, L, n] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['edge', E, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(L, n)); g.setIndex(I); g.addGroup(0, I.length, 0); return g;
}
// a piece of card with a picture on its front (painted by print)''')
r("shadow = 0.02, torn = false } = {}) {","shadow = 0.02, torn = false, photo = false } = {}) {")
r("m = new THREE.Mesh(thick(dd(S.shape), S.holes.map(dd), w, h, torn), [cardMat(tex)])","m = new THREE.Mesh(photo ? curled(w, h) : thick(dd(S.shape), S.holes.map(dd), w, h, torn), [cardMat(tex)])")
r("a soft shadow behind. torn: handmade paper, with a rough edge","a soft shadow behind. torn: handmade paper, with a rough edge; photo: a thin glossy print")
open(p,'w').write(t)

p='js/xmas/vrparts.js'; t=open(p).read()
r("(the fir, the holly and the wood: nobody waits for it)\n","(the fir, the holly and the wood: nobody waits for it)\n    V.fetchReal();      // (nor for the real cards: they take over from the painted ones when they've come)\n")
open(p,'w').write(t)

p='js/xmas/vrmenu.js'; t=open(p).read()
r("V.holly(g, H * 0.32, H * 0.66, H / 70, -0.5); V.holly(g, W - H * 0.32, H * 0.66, H / 70, 0.5);","V.holly(g, H * 0.30 + 20, H * 0.64, H / 84, -0.5); V.holly(g, W - H * 0.30 - 20, H * 0.64, H / 84, 0.5);")
r("// (printed again on the same sheet",'''// the real thing, if it's come (vrcards.js: fetchReal): what each needs, and how it's put together
const needs = (it) => (it.kind === 'person' ? ['print', 'bokeh'] : [it.id]), realArt = (it, w, h, hot, off) => (it.kind === 'person' ? V.snap(it, w, h, hot) : it.kind === 'photo' ? V.written(it, w, h, off) : V.real(it.id));
// (printed again on the same sheet''')
r("this.t = 9; this.hot = -1;","this.t = 9; this.hot = -1; this.later = []; this.fades = []; this.fresh = [];")
r("  work() {",'''  // a picture for something: the real one if it's here, else the painted one, and the real one put down for later. K[slot] is where it's kept, K.face what shows it
  art(K, slot, need, real, painted) { const here = V.got(...need); K[slot] = here ? real() : painted(); this.fresh.push(K[slot]); if (!here) this.later.push({ K, slot, need, real }); return K[slot]; }
  // one that's come since: over it goes, at once if nobody can see it, or gently if they can. False if it's being pointed at
  renew(q, hot, send) { const { K, slot } = q, seen = this.root.visible, old = K[slot], T = this.things[hot]; if (!K.face || (seen && T && T.card === K)) return false; const t = q.real(); send(t); K[slot] = t; this.later.splice(this.later.indexOf(q), 1); const i = this.fresh.indexOf(old); if (i >= 0) this.fresh.splice(i, 1); if (K.face.map === old) { if (seen) { K.face.change(t); this.fades.push([K.face, old]); return true; } K.face.map = t; } old.dispose(); return true; }
  work() {''')
r("const hang = (tex, w, h, a, y, r, torn) => { const o = new THREE.Group(), c = V.cardMesh(tex, w, h, { shadow: 0, torn });","const hang = (tex, w, h, a, y, r, torn, photo) => { const o = new THREE.Group(), c = V.cardMesh(tex, w, h, { shadow: 0, torn, photo });")
r("const draw = bannerDraw(D.t), late = !V.hasBits(), tex = V.print(w, h, draw), [o, c] = hang(tex, w, h, 0, y, R, true); if (late) V.when(() => reprint(tex, w, h, draw));","const draw = bannerDraw(D.t), late = !V.hasBits(), n = 'banner_' + this.id, K = { cool: null }, tex = this.art(K, 'cool', [n], () => V.real(n), () => V.print(w, h, draw)), [o, c] = hang(tex, w, h, 0, y, R, true); K.face = c.card.material[0]; if (late && !tex.lit) V.when(() => { if (K.cool === tex) reprint(tex, w, h, draw); });")
r("const [o, c] = hang(cardArt(it, W, H, false), W, H, a,","const K = { cool: null, warm: null }, [o, c] = hang(this.art(K, 'cool', needs(it), () => realArt(it, W, H, false), () => cardArt(it, W, H, false)), W, H, a,")
r("+ 0.018, R); o.rotateZ(sw);","+ 0.018, R, false, it.kind === 'person'); o.rotateZ(sw);")
r("const K = { o, c, w: W, h: H, it, pop: 0, face: c.card.material[0], cool: c.card.material[0].map, warm: null, seed: i * 1.7 + y };","Object.assign(K, { o, c, w: W, h: H, it, pop: 0, face: c.card.material[0], seed: i * 1.7 + y });")
r("{ K.warm = cardArt(it, W, H, true); yield; }","{ this.art(K, 'warm', needs(it), () => realArt(it, W, H, true), () => cardArt(it, W, H, true)); yield; }")
r("{ K.no = cardArt(it, W, H, false, it.notNan); yield; }","{ this.art(K, 'no', needs(it), () => realArt(it, W, H, false, it.notNan), () => cardArt(it, W, H, false, it.notNan)); yield; }")
r("small(art, w, h, a, y, t) { const o = new THREE.Group(), c = V.cardMesh(V.print(w, h, (g, W, H) => V.BOX.button(g, 0, 0, W, H, art, false)), w, h);","small(art, w, h, a, y, t) { const o = new THREE.Group(), n = t.back ? 'back' : art === BOOK ? 'book' : null, K = { cool: null }, draw = () => V.print(w, h, (g, W, H) => V.BOX.button(g, 0, 0, W, H, art, false)), c = V.cardMesh(n ? this.art(K, 'cool', [n], () => V.real(n), draw) : draw(), w, h);")
r("const T = { o: c, w, h, card: { o, c, w, h, pop: 0, seed: 0, still: true }, ...t };","const T = { o: c, w, h, card: Object.assign(K, { o, c, w, h, face: c.card.material[0], pop: 0, seed: 0, still: true }), ...t };")
r("    this.t += dt; const s = this.t < 2.2","    if (this.fades.length) this.fades = this.fades.filter(([m, old]) => { if (!m.on(dt)) return true; old.dispose(); return false; }); this.t += dt; const s = this.t < 2.2")
r("  // the next screens, painted while",'''  // the real cards as they come, and whatever's not been sent to the graphics chip yet: one of them, then a rest, so nothing's ever held up by it
  renew(dt, hot) {
    if (!this.made || (this.rest = (this.rest || 0) - dt) > 0) return; const send = (t) => { try { this.wait.r.initTexture(t); } catch (e) {} this.rest = 0.12; };
    for (const id of new Set([this.cur, 'start', 'who', 'house', 'what'])) { const s = this.scr[id]; if (!s) continue; for (const q of s.later) if (V.got(...q.need) && s.renew(q, hot, send)) return; if (s.root.visible) s.fresh.length = 0; else if (s.fresh.length) { send(s.fresh.shift()); return; } }
  }
  // the next screens, painted while''')
r("if (!this.on || !this.cur) { this.ahead();","if (!this.on || !this.cur) { this.ahead(); this.renew(dt, -1);")
r("if (this.t > 1.2) this.ahead(); }","if (this.t > 1.2) this.ahead(); } this.renew(dt, S ? r.hot : -1);")
r("const btn = (name, icon, color, x, o) => { const bw = 0.40, bh = 0.115, c = V.cardMesh(V.print(","const btn = (name, icon, color, x, o) => { const bw = 0.40, bh = 0.115, n = 'how' + name.toLowerCase(), c = V.cardMesh(V.got(n) ? V.real(n) : V.print(")
open(p,'w').write(t)
