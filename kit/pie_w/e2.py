import re
def ed(p, L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1, (p, s.count(a), a[:100]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('js/xmas/main.js',[
("function mouthGap(it) {\n","function mouthGap(it) {\n  if (player.tiny) return player.tiny.mouth(it);\n"),
("if (extras && extras.tap(raycaster.ray)) return; if (tiny()) return; const ray","if (extras && extras.tap(raycaster.ray)) return; if (player.tiny) { player.tiny.tap(raycaster.ray); return; } if (tiny()) return; const ray"),
("  if (player.scale < 0.5) return null;      // (the size of a toy: extras/mincepie.js)\n","  if (player.scale < 0.5) return player.tiny ? player.tiny.aim() : null;      // (the size of a toy: extras/mincepie_hands.js)\n"),
("  if (G.over || tiny()) return;\n  if (mode && mode.onThrow","  if (G.over) return; if (player.tiny) { player.tiny.button(); return; } if (tiny()) return;\n  if (mode && mode.onThrow"),
("!aimTarget() && !(teddy && teddy.play.aimed(camera));","!aimTarget() && !(teddy && !player.tiny && teddy.play.aimed(camera));"),
("'Not now: Nan\\'s hungry!' : (carrier","'Not now: Nan\\'s hungry!' : player.scale < 0.5 ? 'You\\'re far too small to drive!' : (carrier"),
("dp = Math.hypot(dxp, dzp);\n    if (dp < 0.45 && dp > 1e-3 && !(cast[i].shot && player.flatMode)) { a.root.x += dxp / dp * (0.45 - dp); a.root.z += dzp / dp * (0.45 - dp); }","dp = Math.hypot(dxp, dzp), ring = player.ring ?? 0.45;      // (ring: next to nothing while you're tiny, or they'd all slide off out of reach. extras/mincepie.js)\n    if (dp < ring && dp > 1e-3 && !(cast[i].shot && player.flatMode)) { a.root.x += dxp / dp * (ring - dp); a.root.z += dzp / dp * (ring - dp); }"),
("restart: () => replay(), menu: () => toMenu(), mute: (m) => setMuted(m) });","restart: () => replay(), menu: () => toMenu(), mute: (m) => setMuted(m), big: extras && extras.by.mincepie && extras.by.mincepie.small ? () => { setPaused(false); extras.by.mincepie.normal(); } : null });"),
])
ed('js/xmas/hud.js',[
("    const hb = m.querySelector('[data-p=\"headbob\"]');","    m.querySelector('[data-p=\"big\"]').hidden = !act.big;      // (only while you're tiny: extras/mincepie.js)\n    const hb = m.querySelector('[data-p=\"headbob\"]');"),
])
ed('js/xmas/teddy.js',[("this.shove(ph.x, ph.z, 0.42, dt);","this.shove(ph.x, ph.z, Math.min(0.42, this.g.player.ring ?? 0.42), dt);")])
ed('js/xmas/reach.js',[
("const g = this.g, p = this.p, T = this.top, A = h.aim;","const g = this.g, p = this.p, T = this.top, A = h.aim, wee = p.scale < 0.5, W = wee ? 0.25 : 1, FAR = wee ? 0.75 : 7.5;      // (wee: you're the size of a toy, so near is nearer, and it isn't pointed at from across the room: extras/mincepie.js)\n   "),
("const nr = 0.11 + more(p, at.y);","const nr = 0.11 * W + more(p, at.y);"),
("if (ptr && al > 0.2 && al < 7.5 && al < wall + 0.04) { const z = foodSize(it.type), k = it.obj.scale.y, tol = (Math.max(0.075, it.radius * 1.2) + al * 0.03) * (w ? 1.7 : 1),","if (ptr && al > 0.2 * W && al < FAR && al < wall + 0.04) { const z = foodSize(it.type), k = it.obj.scale.y, tol = (Math.max(0.075, it.radius * 1.2) + al * 0.03) * (w ? 1.7 : 1) * W,"),
("const nr = 0.08 + more(p, e._cw.y);","const nr = 0.08 * W + more(p, e._cw.y);"),
("if (t < 3.6 && t < wall + 0.02)","if (t < Math.min(3.6, FAR) && t < wall + 0.02)"),
("const td = ptr && !h.teddy ? g.teddy : null;","const td = ptr && !h.teddy && !wee ? g.teddy : null;"),
])
ed('js/xmas/vrhouse.js',[
("  off() { if (!this.test) return;","""  // ONE MORE BUTTON, on a little card of its own under Y's, there only while on() says so (the tiny mince pie: extras/mincepie.js). It's made ahead
  strip(name, icon, color, fn, on) {
    const h = 0.166, Q = new Panel({ w: 0.78, h, buttons: btns([[name, icon, color, () => { this.resume(); fn(); }]], 40, 20, 700, 126, 14), draw: () => {} }), P = this.pause, y = -(P.h + h) / 2 - 0.012, B = Q.things[0]; Q.glow.removeFromParent();
    for (const o of [Q.card, B.o]) { o.position.y += y; o.visible = false; P.root.add(o); } this.more = { P, B, card: Q.card, on }; return Q.card; }
  strips(P) { const M = this.more; if (!M || P !== M.P) return; const on = !!M.on(), i = P.things.indexOf(M.B); M.card.visible = M.B.o.visible = on; if (on && i < 0) P.things.push(M.B); else if (!on && i >= 0) P.things.splice(i, 1); }
  off() { if (!this.test) return;"""),
("s = g - Math.max(0, 0.9 - g) * 1.5 - Math.abs(a) * 1.1 - Math.max(0, Math.abs(a) - side) * 3;","s = (g - Math.max(0, 0.9 * K - g) * 1.5) / K - Math.abs(a) * 1.1 - Math.max(0, Math.abs(a) - side) * 3;"),
("  way(eye, far, half, list, side = 9) { const f","  way(eye, far, half, list, side = 9) { const K = this.W.player.scale || 1, f"),
("this.open = P; this.doorT = 0; P.root.visible = true;","this.open = P; this.doorT = 0; const K = this.pt.k = this.W.player.scale || 1; this.strips(P); P.root.visible = true;"),
("w = this.way(e, AWAY, P.w * (P.big || 1) / 2 + 0.06, [0,","w = this.way(e, AWAY * K, (P.w * (P.big || 1) / 2 + 0.06) * K, [0,"),
("d = Math.max(0.4, w.g), k = d / AWAY; P.root.position","d = Math.max(0.4 * K, w.g), k = d / AWAY; P.root.position"),
])
ed('js/xmas/vrparts.js',[
("this.side = 'right'; this.down = { left: true, right: true };","this.side = 'right'; this.k = 1; this.down = { left: true, right: true };"),
("const L = _b.length(); this.root.visible = L > 0.01; if (L > 0.01) {","const L = _b.length(), S = this.k; this.root.visible = L > 0.01 * S; if (L > 0.01 * S) {"),
("this.beam.scale.set(1, L, 1);","this.beam.scale.set(S, L, S);"),
("THREE.MathUtils.clamp(0.036 * L, 0.024, 0.07)","THREE.MathUtils.clamp(0.036 * L, 0.024 * S, 0.07 * S)"),
])
s=open('js/xmas/hud.js').read(); i=s.index('<button class="row on" data-p="headbob">'); print(repr(s[i-700:i+200]))
