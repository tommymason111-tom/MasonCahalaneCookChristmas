import re
def sub(p,L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
# the door's line goes once it's open
sub('js/xmas/nanglow.js',[
 ("if (e) this.doorOf = e; this.dk = clamp(this.dk + (e ? dt * 4 : -dt * 4), 0, 1); }\n    const q = this.doorOf; D.visible = this.dk > 0.01 && !!q; if (!D.visible) return; const open = q.open ? q.open() : q.d.isOpen, b","if (e) this.doorOf = e; const o = e && (e.open ? e.open() : e.d.isOpen); this.dk = clamp(this.dk + (e && !o ? dt * 4 : -dt * 4), 0, 1); }      // (open: it's what's inside that's got the gold line)\n    const q = this.doorOf; D.visible = this.dk > 0.01 && !!q; if (!D.visible) return; const b"),
 (" U2.uFill.value += ((open ? 0 : 1) - U2.uFill.value) * Math.min(1, dt * 6); this.dm.opacity = this.dk * (open ? 0.75 : 1);"," this.dm.opacity = this.dk;"),
 (" * (0.55 + 0.45 * uFill); diffuseColor","; diffuseColor"),
 ("uniform vec2 uSz; uniform float uFill; uniform float uE;","uniform vec2 uSz; uniform float uE;"),
 ("uFill: { value: 1 }, ",""),
 ("float ln = 0.007;","float ln = 0.005;"),
])
# the handle: a softer green, see-through, with only a hint of light round it
sub('js/xmas/reach.js',[
 ("//   a handle: painted bright green, with a soft green glow.","//   a handle: tinted a soft green, with just a hint of light round it."),
 ("const GREEN = 0x27ff7e,","const GREEN = 0x56d98c,"),
 ("color: GREEN, transparent: true, opacity: 0.95, polygonOffset","color: GREEN, transparent: true, opacity: 0.5, polygonOffset"),
 ("this.paint.opacity = 0.8 + 0.2 * this.pulse;","this.paint.opacity = 0.44 + 0.1 * this.pulse;"),
 ("S.glow.scale.setScalar(0.17 + Math.min(0.3, H.len) * 0.55 + 0.02 * this.pulse); }","S.glow.scale.setScalar(0.12 + Math.min(0.3, H.len) * 0.5); }"),
 ("S.glow.material.opacity = 0.55 * S.a;","S.glow.material.opacity = (h.door ? 0.05 : 0.14) * S.a;      // (and all but gone once your hand's on it)"),
])
