p='js/xmas/extras/wardrobe.js'; t=open(p).read()
def r(a,b,n=1):
    global t; assert t.count(a)==n,(a[:70],t.count(a)); t=t.replace(a,b)
r("NEAR = 2.3, BLOWN = 34;","NEAR = 2.3, SEEN = 7.5, BLOWN = 34, _q = new THREE.Quaternion(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));      // (NEAR: how close you're stood in front of them. SEEN: how far off the light can be seen from)")
r("//   in the headset: a hand pushed in","// It's all said out loud (wood_sounds.js, wood_play.js), and there's something for you to do: warm the lamp, throw snowballs, stroke the lion.\n//   in the headset: a hand pushed in")
r("""merry: () => E.tell('🦁', 'MERRY CHRISTMAS FROM THE WOOD!', 'Have a chat with them. Home is back through the wardrobe', 5) })""","""merry: () => E.tell('🦁', 'MERRY CHRISTMAS FROM THE WOOD!', 'Stay and chat, or throw some more snowballs. Home is back through the wardrobe', 6), ask: (what) => this.ask(what), buzz: (k, ms) => { if (g.renderer.xr.isPresenting) for (const q of g.player.hands) if (q.source && q.pulse) q.pulse(k, ms); } })""")
# the light
i=t.index("  // a cold light coming between the coats\n"); j=t.index("  can() { const A = this.A;")
t=t[:i]+"""  // a cold light coming between the coats: behind them, in streaks out through the gaps, and spilt on the floor in front, so there's something to see from across the hall (it's a tint as much as a light, or
  // it'd not show at all against a white cupboard by day). One mesh: fit() lays its three pieces out for whichever coats they are
  async shine() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const q = c.getContext('2d'), D = q.createImageData(256, 128), r = [0.13, 0.31, 0.44, 0.60, 0.73, 0.88], wide = [0.030, 0.045, 0.025, 0.050, 0.028, 0.040], much = [0.6, 0.9, 0.7, 1, 0.75, 0.6]; for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) { const u = (x % 128 + 0.5) / 128, v = (y + 0.5) / 128, d = Math.min(1, Math.hypot(u - 0.5, v - 0.5) * 2), soft = Math.pow(1 - d, 1.3) * (1 + 0.5 * d); let a = soft; if (x > 127) { a = 0; r.forEach((m, i) => { const w = wide[i], e = (u - m - (v - 0.5) * 0.05 * (i - 2.5)) / w; a += much[i] * Math.exp(-e * e); }); a = Math.min(1, a * 0.75 + 0.35) * Math.sin(Math.PI * v) * Math.pow(Math.sin(Math.PI * u), 0.6); } const o = (y * 256 + x) * 4; D.data[o] = D.data[o + 1] = D.data[o + 2] = 255; D.data[o + 3] = Math.round(255 * Math.min(1, a)); } q.putImageData(D, 0, 0);
    const t = this.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.BufferGeometry(), uv = []; for (const x0 of [0, 0.5, 0]) uv.push(x0 + 0.004, 0, x0 + 0.496, 0, x0 + 0.496, 1, x0 + 0.004, 1); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(36), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const col = []; for (const k of [0.85, 0.62, 0.42]) for (let i = 0; i < 4; i++) col.push(0.50, 0.86, 1.45, k); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex([0, 1, 2, 0, 2, 3, 8, 9, 10, 8, 10, 11, 4, 5, 6, 4, 6, 7]);
    const m = this.glow = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ name: 'the light behind the coats', map: t, vertexColors: true, transparent: true, opacity: 0, premultipliedAlpha: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide })); m.name = 'a draught'; m.userData.live = true; m.raycast = () => {}; m.visible = false; m.frustumCulled = false; const iS = new Float32Array(BLOWN * 4); for (let i = 0; i < iS.length; i++) iS[i] = Math.random(); this.B = { uAt: { value: V() }, uBox: { value: V() }, uN: { value: new THREE.Vector2(1, 0) }, uT: { value: 0 }, uK: { value: 0 } }; this.blow = plain(new THREE.Mesh(squares([['iS', iS]], BLOWN), new THREE.ShaderMaterial({ name: 'draught', uniforms: this.B, vertexShader: BLOW, fragmentShader: FLAKE, transparent: true, depthWrite: false, toneMapped: false })), 4); m.add(this.blow); this.g.scene.add(m); await this.E.ready(m);
  }
  // (x: along them, y: up from the floor, z: out from their front)
  fit(c) {
    if (this.fits === c) return; this.fits = c; const G = this.glow, P = G.geometry.attributes.position, w = c.w, m = (c.y0 + c.y1) / 2, h = (c.y1 - c.y0) / 2; G.position.set(c.x, c.f, c.z); G.rotation.y = Math.atan2(c.nx, c.nz); let i = 0; const four = (...L) => { for (const [x, y, z] of L) P.setXYZ(i++, x, y, z); };
    four([-w * 0.80, m - h * 1.5, -0.24], [w * 0.80, m - h * 1.5, -0.24], [w * 0.80, m + h * 1.5, -0.24], [-w * 0.80, m + h * 1.5, -0.24]); four([-w * 0.52, m - h * 1.15, 0.03], [w * 0.52, m - h * 1.15, 0.03], [w * 0.52, m + h * 1.12, 0.03], [-w * 0.52, m + h * 1.12, 0.03]); four([-w * 0.85, 0.014, 1.15], [w * 0.85, 0.014, 1.15], [w * 0.85, 0.014, -0.45], [-w * 0.85, 0.014, -0.45]); P.needsUpdate = true;
    const B = this.B; B.uAt.value.set(c.x, m + c.f, c.z); B.uBox.value.set(w * 0.9, h * 1.5, c.f); B.uN.value.set(c.nx, c.nz);
  }
  // the light, from as far off as you can see them (d: how far)
  light(dt, h, can) {
    let c = null, bd = SEEN; for (const q of this.ways) { const dx = h.x - q.x, dz = h.z - q.z, n = dx * q.nx + dz * q.nz, d = Math.hypot(dx, dz); if (d >= bd || n < -0.3 || Math.abs(h.y - q.f - 1.4) > 1.1 || (q.door && !q.door.isOpen)) continue; bd = d; c = q; } const G = this.glow; if (c && this.fits !== c && this.k > 0.02) c = null;      // (one goes out before the next comes on)
    const want = c && can ? (0.72 + 0.28 * clamp((4 - bd) / 2.5, 0, 1)) * clamp((SEEN - bd) / 1.5, 0, 1) : 0; if (c && want) this.fit(c); this.k += clamp(want - this.k, -dt * 1.5, dt * 0.9); if (this.k < 0.004) { if (G.visible) G.visible = false; return; }
    G.visible = true; G.material.opacity = this.k * (0.86 + 0.10 * Math.sin(this.t * 1.3) + 0.04 * Math.sin(this.t * 3.7)); this.B.uT.value = this.t; this.B.uK.value = this.k * clamp((4.2 - bd) / 1.8, 0, 1); this.blow.visible = this.B.uK.value > 0.01;
  }
"""+t[j:]
r("let at = null, bd = NEAR; for","const can = this.can(); this.light(dt, h, can); let at = null, bd = NEAR; for")
r("this.push = 0; if (this.k > 0) { this.k = Math.max(0, this.k - dt * 1.5); this.glow.material.opacity = this.k * 0.7; if (!this.k) this.glow.visible = false; } return; }","this.push = 0; return; }")
i=t.index("    if (bd > 1.1) this.armed = true; const G = this.glow, can"); j=t.index("if (!can) return;\n",i); t=t[:i]+"    if (bd > 1.1) this.armed = true; "+t[j:]
# going
r("this.armed = false; this.push = this.in[0] = this.in[1] = 0; _v.set(c.x,","this.F.snd.open(this.F.done); this.armed = false; this.push = this.in[0] = this.in[1] = 0; _v.set(c.x,")
r("this.F.arrive(); this.gust = 2; this.back = 0;","this.F.arrive(); this.gust = 2; this.back = 0; this.kick = 0;")
r("there\\'s a WOOD. Home is back through the wardrobe behind you.', 7); snd('windchime', null, 0.5); sfx('gust', null, 0.3); }","there\\'s a WOOD. Home is back through the wardrobe behind you.', 4); snd('windchime', null, 0.5); if (!this.F.snd.fx('through', null, 0.7)) sfx('gust', null, 0.3); }\n  // what they'd like you to do, and how\n  ask(what) { const xr = this.g.renderer.xr.isPresenting, tap = matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click', [i, t, l] = { lamp: ['🧊', 'WARM UP THE LAMP!', xr ? 'Walk up to the frozen lamp post, or point at it and pull the trigger' : `Walk up to the frozen lamp post, or ${tap.toLowerCase()} it`], snow: ['❄️', 'SNOWBALL FIGHT!', xr ? 'Point at the Snow Queen and pull the trigger' : `${tap} the Snow Queen to throw one at her`], lion: ['🦁', 'STROKE THE LION', xr ? 'Walk up and put your hand on his mane' : `${tap} his mane, or walk right up to him`] }[what]; this.E.tell(i, t, l, what === 'snow' ? 4.5 : 5.5); }")
# there
r("      // (a hand on one of them: they know, and you feel it)\n","      if (this.F.feel(_d.set(x, y, z))) { q.pulse && q.pulse(0.8, 200); continue; }      // (a warm hand on the frozen lamp)\n      // (a hand on one of them: they know, and you feel it)\n")
i=t.index("  tap(ray) { const A = this.A;"); j=t.index("  off() { this.reset(); }")
t=t[:i]+"""  // tapped, or clicked: the wardrobe takes you home, the lamp's warmed, one of them has a word with you, and anywhere else it's a snowball (in a fight, it's always a snowball)
  tap(ray) {
    const A = this.A, F = this.F; if (!A || !A.on || A.busy) return false; ray2.origin.set(ray.origin.x - A.x, ray.origin.y, ray.origin.z - A.z); const o = ray2.origin, d = ray2.direction.copy(ray.direction), w = F.hit(o, d, 9), f = ground(0, 3); if (!w && F.want === 'lamp' && F.post_(o, d)) return F.warmed();
    box.min.set(DOOR[0] - 0.95, f, DOOR[1] - 0.35); box.max.set(DOOR[0] + 0.95, f + 2.4, DOOR[1] + 0.35); const q = w ? null : ray2.intersectBox(box, _v), far = q ? q.distanceTo(o) : Infinity; if (far < 4.5) { this.home(); return true; } if (w && !F.duel) return F.touch(w) || true; F.toss(o, d); return true;
  }
  // the trigger, in the headset: on one of them, on the lamp, or it's a snowball
  press(h, k) {
    const A = this.A, F = this.F; if (!A || A.on !== this.P || A.busy || !h.pos) return false; const w = F.at(_d.set(h.pos.x - A.x, h.pos.y, h.pos.z - A.z), 0.22); if (w && !F.duel) { h.pulse && h.pulse(0.5, 40); F.touch(w); return true; }
    if (k !== 'sel' || h.held || !h.ctrl) return false; h.ctrl.getWorldQuaternion(_q); const o = ray2.origin.copy(_d), d = ray2.direction.set(0, 0, -1).applyQuaternion(_q); if (F.want === 'lamp' && F.post_(o, d)) { h.pulse && h.pulse(0.6, 80); return F.warmed(); } const who = F.duel ? null : F.hit(o, d, 5); if (who && who !== F.queen) { h.pulse && h.pulse(0.4, 40); F.touch(who); return true; } if (F.toss(o, d)) h.pulse && h.pulse(0.5, 60); return true;
  }

"""+t[j:]
open(p,'w').write(t)
p='js/xmas/extras/wood_folk.js'; t=open(p).read()
r("  leave() { this.bub.stop(); this.snd.close(); this.balls","  leave(quiet = true) { this.bub.stop(); if (quiet) this.snd.close(); this.balls")
r("arrive() { this.leave(); this.snd.open","arrive() { this.leave(false); this.snd.open")
open(p,'w').write(t)
p='js/xmas/extras/wood_sounds.js'; t=open(p).read()
r("const FIRST = ['f1', 'wood',","const FIRST = ['through', 'f1', 'wood',"); r("AGAIN = ['f8', 'wood',","AGAIN = ['through', 'f8', 'wood',")
open(p,'w').write(t)
