R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/light/'
def ed(p,L):
    s=open(R+p).read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+p,'w').write(s)
ed('js/nav.js',[("""      const p = this.center(cand[Math.floor(Math.random() * cand.length)]);
      if (out.every(o => o.distanceTo(p) > minGap)) out.push(p.clone());
""","""      const p = this.center(cand[Math.floor(Math.random() * cand.length)], _spot); let clear = true;
      for (let q = 0; q < out.length; q++) { const dx = out[q].x - p.x, dy = out[q].y - p.y; if (dx * dx + dy * dy <= minGap * minGap) { clear = false; break; } }      // (up to three thousand goes, each asked of all there are so far)
      if (clear) out.push(p.clone());
"""),("export class NavGrid","const _spot = new THREE.Vector2();\nexport class NavGrid")])
ed('js/xmas/drive.js',[("  t.colorSpace" if False else "// ","// ")] if False else [
 ("this.sign = sign([C.hop || 'DRIVE ' + C.own, 'press  A  or  X'], 0.62, 0.2); this.sign.visible = false;","this.sign = signs.get(id) || signOf(C); signs.delete(id); this.sign.visible = false;"),
 ("import { SatNav } from './satnav.js';","import { SatNav, unitAhead } from './satnav.js';"),
])
s=open(R+'js/xmas/drive.js').read()
i=s.index("export function sign(text, w, h, px = 512) {"); j=s.index("\n}\n",i)+3
s=s[:j]+"""// (ahead of time, a bit at a time: every car's shapes, its sign and its stuck-on sat nav. rest(): somewhere to stop for the headset's hallway. All in one go it was a picture that didn't come)
const signs = new Map(), signOf = (C) => sign([C.hop || 'DRIVE ' + C.own, 'press  A  or  X'], 0.62, 0.2);
export async function carsAhead(cars, rest) { signs.clear(); for (const { id } of cars) { if (!things.has(id) || !CARS[id]) continue; for (const [n, how] of [['', null], ['-in', null], ['-steer', null], ['-wheel', { mid: true }]]) { things.parts(id + n, how); await rest(); } signs.set(id, signOf(CARS[id])); await rest(); unitAhead(id); await rest(); } }
"""+s[j:]
open(R+'js/xmas/drive.js','w').write(s)
ed('js/xmas/satnav.js',[("const u = c.unit = portable(S);","const u = c.unit = units.get(S) || portable(S); units.delete(S);"),
 ("export class SatNav {","// (one made before it's wanted: drive.js carsAhead)\nconst units = new Map(); export const unitAhead = (id) => { const S = SCREENS[id]; if (S && S.unit && !units.has(S)) units.set(S, portable(S)); };\nexport class SatNav {")])
ed('js/xmas/main.js',[("for (const c of room.cars || []) for (const [n, how] of [['', null], ['-in', null], ['-steer', null], ['-wheel', { mid: true }]]) { things.parts(c.id + n, how); await step(); }\n","await carsAhead(room.cars || [], step);\n"),
 ("// (the cars' shapes, unpacked one at a time first: each is a good few thousand corners)\n","// (the cars' shapes and signs, one at a time first)\n")])
ed('js/xmas/vrcards.js',[("if (i % 70 === 69) yield; }","if (i % 24 === 23) yield; }"),("{ if (i % 30 === 29) yield; for (let j = 0; j < K; j++) {","{ if (i % 14 === 13) yield; for (let j = 0; j < K; j++) {")])
