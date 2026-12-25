// fast numbers: env SCEN, TAG, SHOTS=1 (a few pictures), ID
const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/';
const TAG = process.env.TAG || 'IT', OUT = Q + 'shots/' + TAG + '/'; fs.mkdirSync(OUT, { recursive: true });
const id = process.env.ID || 'sophie', SC = (process.env.SCEN || 'walk,stride,sit,run,lie').split(',');
for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((id) => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded) && XM.allIn, id); if (ok) break; }
await ev(fs.readFileSync(Q + 'lib.js', 'utf8')); await ev(fs.readFileSync(Q + 'lib2.js', 'utf8'));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } if (XM.player.flatGrip) XM.player.flatGrip.visible = false; });
if (process.env.DBG) await ev((id) => { const T = XM.THREE, c = QA.C(id); for (const o of c.rag.group.children) { if (o.name === 'skirt') o.material = new T.MeshLambertMaterial({ color: 0x30c030, side: 2 }); if (o.name === 'legs') o.material = new T.MeshLambertMaterial({ color: 0x3050ff }); } c.rag.mesh.material = new T.MeshLambertMaterial({ color: 0xdddddd, side: 2 }); }, id);
const P0 = await ev(() => { const L = XM.room.lawn; return { x: (L.x0 + L.x1) / 2, z: (L.z0 + L.z1) / 2, yaw: (L.x1 - L.x0) > (L.z1 - L.z0) ? Math.PI / 2 : 0 }; });
const step = (n) => ev(([n, id]) => { const c = QA.C(id); for (let i = 0; i < n; i++) { if (c.rag.rig) c.rag.rig.drawnAt = performance.now(); const pr = XM.player.rig.position; pr.x = c.rag.root.x + 2.2; pr.z = c.rag.root.z; XM.sim(1 / 30); } }, [n, id]);
const agg = {};
const sample = async (scen, k, view) => {
  const o = await ev((id) => { const l = QA.low(id), f = QA.fold(id), p = QA.poke(id); return { p98: l.p98, b25: l.b25, max: l.max, sk: l.ex.skirt && l.ex.skirt.p98, skb: l.ex.skirt && l.ex.skirt.b25, lg: l.ex.legs && l.ex.legs.p98, lgb: l.ex.legs && l.ex.legs.b25, poke: p && p.bad, ...f, pn: QA.pin(id), cols: (() => { const c = QA.sk(id).cols || {}; return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 6); })() }; }, id);
  const a = agg[scen] || (agg[scen] = { n: 0 }); a.n++; for (const key in o) if (typeof o[key] === 'number') { a[key + '_max'] = Math.max(a[key + '_max'] ?? -1e9, o[key]); a[key + '_sum'] = (a[key + '_sum'] || 0) + o[key]; }
  if (process.env.V) console.log('S', scen, k, JSON.stringify(o));
  if (view && process.env.SHOTS) { await ev(([id, v, w]) => { const j = QA.joint(id, 'uLegL', 'a'), kk = QA.joint(id, 'uLegR', 'a'), a = QA.joint(id, 'lLegL', 'b'), b = QA.joint(id, 'lLegR', 'b'); QA.aim(id, w ? { side: [1, 0.6, 0], q34: [0.7, 0.6, 0.7], front: [0, 0.6, 1] }[v] : v, [(j[0] + kk[0] + a[0] + b[0]) / 4, (j[1] + kk[1] + a[1] + b[1]) / 4, (j[2] + kk[2] + a[2] + b[2]) / 4], 1.6, 30, w); return QA.mag(id); }, [id, view, scen === 'lie']); await shot(`${OUT}${scen}${k}_${view}`); }
};
if (SC.includes('stand')) { await ev(([id, p]) => { QA.solo(id, p.x, p.z, 0); }, [id, P0]); await step(60); await sample('stand', 0, 'q34'); if (process.env.CAPS) console.log('CAPS', JSON.stringify(await ev((id) => { const r = QA.C(id).rag, L = r.cloth.legs, caps = r.cloth.caps; return { caps: caps.slice(0, 8).map(c => [c.ra.toFixed(3), c.rb.toFixed(3), c.s]), NL: L.NL, n: caps.length, kH: r.rig.spec.kH }; }, id))); }
if (SC.includes('walk') || SC.includes('run')) for (const [nm, sp, N, ev2] of [['walk', 0.9, 30, 2], ['run', 3.2, 20, 1]]) if (SC.includes(nm)) {
  await ev(([id, p, sp]) => { const s = Math.sin(p.yaw), co = Math.cos(p.yaw), c = QA.solo(id, p.x - s * 6, p.z - co * 6, p.yaw); for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.goTo(p.x + s * 12, p.z + co * 12, sp); }, [id, P0, sp]);
  await step(30); for (let k = 0; k < N; k++) { await step(ev2); await sample(nm, k, k % 5 === 1 ? 'side' : null); }
}
if (SC.includes('stride')) {
  await ev(([id, p]) => { const c = QA.solo(id, p.x, p.z, 0); for (let i = 0; i < 20; i++) XM.sim(1 / 30); c.__xp = { uLegL: [0, -0.75, 0.66], lLegL: [0, -1, 0.15], uLegR: [0, -0.8, -0.6], lLegR: [0, -0.7, -0.7] };
    if (!c.__xpw) { c.__xpw = true; const f = c.personalityPose ? c.personalityPose.bind(c) : null; c.personalityPose = function (t) { f && f(t); if (this.__xp) for (const n in this.__xp) { const a = this.__xp[n]; this.rag.aim(n, a[0], a[1], a[2]); } }; } }, [id, P0]);
  await step(30); for (const v of ['q34', 'side', 'front']) { await sample('stride', 0, v); } await ev((id) => { QA.C(id).__xp = null; }, id);
}
if (SC.includes('sit')) {
  await ev((id) => { const c = QA.solo(id, 0, 0, 0); const ss = XM.room.quiz.seats, s = ss[1] || ss[0]; const yaw = s.yaw ?? s.ry ?? 0; c.rag.placeAt(s.x + Math.sin(yaw) * 0.9, s.z + Math.cos(yaw) * 0.9, yaw); for (let i = 0; i < 20; i++) XM.sim(1 / 30);
    for (let k = 0; k < 200 && !c.seated; k++) { c.backTo(s.x, s.z, yaw, true); XM.sim(1 / 30); } for (let i = 0; i < 70; i++) XM.sim(1 / 30); }, id);
  await step(2); await sample('sit', 0, 'q34'); await sample('sit', 0, 'side'); await step(30); await sample('sit', 1, 'front');
  await ev((id) => { const c = QA.C(id); if (c.unseat) c.unseat(); }, id); await step(20);
}
if (SC.includes('lie')) for (let fl = 0; fl < 4; fl++) {
  await ev(([id, p, fl]) => { const c = QA.solo(id, p.x - Math.sin(p.yaw) * 3, p.z - Math.cos(p.yaw) * 3, p.yaw); if (c.rag.setMode) c.rag.setMode('anim', 0); for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.knockOut('launched'); const a = p.yaw + [0, 0.8, -0.8, 0.3][fl], v = [6, 4, 5, 3][fl]; for (const pt of c.rag.list) pt.body.velocity.set(Math.sin(a) * v, [6, 7, 4, 8][fl], Math.cos(a) * v); }, [id, P0, fl]);
  await step(60); for (let k = 0; k < 3; k++) { await step(10); await sample('lie', fl * 3 + k, k === 2 ? (fl % 2 ? 'side' : 'q34') : null); }
}
for (const s in agg) { const a = agg[s], o = {}; for (const key in a) if (key.endsWith('_max')) o[key.slice(0, -4)] = +a[key].toFixed(3) + '/' + +(a[key.slice(0, -4) + '_sum'] / a.n).toFixed(2); console.log('AGG', s, a.n, JSON.stringify(o)); }
console.log('IT DONE');
