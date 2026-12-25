def sub(p,L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('js/xmas/reach.js',[
 ("this.paint.opacity = 0.44 + 0.1 * this.pulse;","this.paint.opacity = (0.44 + 0.1 * this.pulse) * (p.hands.some(h => h.door) ? 0.5 : 1);"),
 ("else k = Math.max(0, 1 - d / 0.24) * 0.7 + (d < 0.24 ? 0.15 : 0); }","else k = Math.max(0, 1 - d / 0.2) * 0.5; }"),
])
sub('js/xmas/vrcomfort.js',[
 ("  gentle: { name: 'Gentle', speed: 0.7, run: 1.35 },\n  middle: { name: 'Middle', speed: 0.85, run: 1.7 },\n  quick: { name: 'Quick', speed: 1, run: 2.1 },",
  "  // (speed: times player.js's 2.6 metres a second. run: times that again, with the left stick clicked. The owner found the first ones slow: 0.7, 0.85 and 1)\n  gentle: { name: 'Gentle', speed: 1.1, run: 1.6 },\n  middle: { name: 'Middle', speed: 1.3, run: 1.65 },\n  quick: { name: 'Quick', speed: 1.5, run: 1.7 },"),
])
sub('js/config.js',[]) 
sub('js/player.js',[
 ("    if (span > 0.005 && span < 0.5) { h.vel.subVectors(h.palm, oldest.p).multiplyScalar(1 / span); h.speed = h.vel.length(); }\n",
  "    if (span > 0.005 && span < 0.5) { h.vel.subVectors(h.palm, oldest.p).multiplyScalar(1 / span); h.speed = h.vel.length(); }\n"
  "    // (and the quickest it's been going this last tenth of a second: what a throw goes by. You let go a touch after your hand's at its fastest)\n"
  "    const e2 = h.hist[(h.hi + HIST - 3) % HIST], s2 = t - e2.t; if (s2 > 0.004 && s2 < 0.2) { _v.subVectors(h.palm, e2.p).multiplyScalar(1 / s2); if (t - h.fastT > 0.1 || _v.lengthSq() > h.fast.lengthSq()) { h.fast.copy(_v); h.fastT = t; } }\n"),
 ("  releaseTommy(h) {",
  "  // how fast something leaves your hand in the headset. Put down gently, it goes just as your hand was going; thrown, it goes further than\n"
  "  // that, and the lighter it is the further (a sweet or a mince pie flies across the room; a bottle or a chair doesn't)\n"
  "  throwVel(h, mass, out) {\n"
  "    const s = h.fast.length(); if (s < 1 || h.fast.dot(h.vel) < 0) return out.copy(h.vel); const u = Math.min(1, (s - 1) / 1.4), k = THREE.MathUtils.clamp(2.25 - (mass || 0.2) * 1.5, 1.3, 2.2);\n"
  "    out.copy(h.vel).lerp(h.fast, u).multiplyScalar(1 + (k - 1) * u); const l = out.length(); return l > 15 ? out.multiplyScalar(15 / l) : out;\n"
  "  }\n\n  releaseTommy(h) {"),
 ("    it.vel.copy(h.vel).multiplyScalar(TUNING.throwBoost);\n","    this.throwVel(h, it.def.mass, it.vel);\n"),
])
sub('js/xmas/loose.js',[("this.held = e; this.drop(h.vel.clone().multiplyScalar(1.3)); }","this.held = e; this.drop(this.g.player.throwVel(h, e.mass || 0.3, new THREE.Vector3())); }")])
