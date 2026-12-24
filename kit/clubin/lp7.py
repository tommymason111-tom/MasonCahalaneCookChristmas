B='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/'
def ed(f,L):
    s=open(B+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(B+f,'w').write(s)
ed('js/levels/clubpool.js',[
("mode: 'rest', t: 0, tip: V(), hand","mode: 'rest', t: 0, tip: V(), w: V(), hand"),
("c.at.copy(c.to); c.dir.copy(c.tod); this.setCue(); } }","c.at.copy(c.to); c.dir.copy(c.tod); c.t = 1; this.setCue(); } }\n  letGo() { const h = this.cue.hand; if (h && h.extra === TAG) { h.extra = null; h.extraCurl = null; } this.cue.lost = 0; this.restCue(); }"),
("this.group.localToWorld(_a.set(POOL.x + x, BED, POOL.z + z)); sfx(name, _a, vol);","this.group.localToWorld(_s.set(POOL.x + x, BED, POOL.z + z)); sfx(name, _s, vol);"),
("_n = V(), _p = V(), _q","_n = V(), _p = V(), _s = V(), _q"),
("if (this.moving || this.over) this.rack(); this.told = false; return; }","if (this.moving || this.over) this.rack(); if (this.cue.hand) this.letGo(); this.told = false; return; }"),
("if (!c.hit) c.w = _n.set(this.x[WHITE], BED + POOL.white, this.z[WHITE]) && [_n.x, _n.y, _n.z]; c.to.set(...c.w).addScaledVector","if (!c.hit) c.w.set(this.x[WHITE], BED + POOL.white, this.z[WHITE]); c.to.copy(c.w).addScaledVector"),
("c.w[0], c.w[2]); }","c.w.x, c.w.z); }"),
("> 0.6 || this.d > 3.5) { if (h.extra === TAG) { h.extra = null; h.extraCurl = null; } c.lost = 0; this.restCue(); return; }","> 0.6 || this.d > 3.5) { this.letGo(); return; }"),
("dispose() { const h = this.cue.hand; if (h && h.extra === TAG) { h.extra = null; h.extraCurl = null; } this.cue.hand = null; for","dispose() { this.letGo(); for"),
("new THREE.Vector3(POOL.x, BED, POOL.z), 9)","new THREE.Vector3(POOL.x, BED, POOL.z), 1.4)"),
("this.stick = inst(cg, 1, 'clubhouse: the cue');","this.stick = inst(cg, 1, 'clubhouse: the cue'); this.stick.frustumCulled = false;"),
("if (t < 0 || t > reach + 1.6) return false;","if (t < 0 || t > reach) return false;"),
])
s=open(B+'js/levels/clubin.js').read()
i=s.index("const vec3 LO = vec3("); j=s.index("void main() {\n  vec3 n = normalize( vN )"); chunk=s[i:j]
s=s[:i]+"${ROOM}\n"+s[j:]
s=s.replace("const FRAG = `","const ROOM = `"+chunk.rstrip()+"`;\nconst FRAG = `",1)
open(B+'js/levels/clubin.js','w').write(s)
ed('js/levels/clubin.js',[
("import { DOORS, seeThrough } from './park_builds.js';","import { DOORS, seeThrough } from './park_builds.js';\nimport { ClubPool } from './clubpool.js';"),
("//   work(on) ","//   pool                         the pool table's balls and cue (clubpool.js), while it's here\n//   work(on) "),
("q.off; }\n  }\n  // what someone","q.off; }\n    if (this.pool) this.pool.update(dt, a, b);\n  }\n  // what someone"),
("this.pics = T; this.state = 'here'; }","this.pics = T; this.pool = new ClubPool(this.group, uniforms(), ROOM); this.state = 'here'; }"),
("forget() { this.gen++; this.state = 'away';","forget() { this.gen++; this.state = 'away'; if (this.pool) this.pool.dispose(); this.pool = null;"),
("this.near = false; this.state = 'away'; this.gen = 0;","this.near = false; this.state = 'away'; this.pool = null; this.gen = 0;"),
])
ed('js/audio.js',[("  // ---- the voice of things: a dog","  poolball(d, t) { click(d, t, 2600, 0.7); tone(d, t, 'sine', 2050, 1980, 0.03, 0.5, 0.0006); tone(d, t, 'sine', 3400, 3300, 0.018, 0.2, 0.0006); tone(d, t, 'triangle', 620, 560, 0.025, 0.22, 0.001); },      // one pool ball on another: a hard, round clack\n  // ---- the voice of things: a dog"),
("'darts_reset', 'dart', 'paddle', 'bounce',","'darts_reset', 'dart', 'paddle', 'bounce', 'poolball',")])
ed('js/xmas/main.js',[("    if (driving && canDrive() === true && driving.tap(","    if (room.park && room.park.club && room.park.club.pool && room.park.club.pool.tap(ray, Math.min(bd, reach + 1.6))) return;      // (a shot at the clubhouse's pool table: levels/clubpool.js)\n    if (driving && canDrive() === true && driving.tap("),
("  if (loose) loose.update(dt);\n","  if (loose) loose.update(dt); if (room.park && room.park.club && room.park.club.pool) room.park.club.pool.play(dt, player, touch.hint);\n")])
