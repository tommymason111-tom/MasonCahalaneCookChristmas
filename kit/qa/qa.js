// QA driver (body for game.cjs). env: IDS (comma), TAG, SCEN (comma list of scenarios), VIEWS, CU=1 close-ups, OUT dir
const fs = require('fs');
const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa/';
const OUT = process.env.OUT || (Q + 'shots/' + (process.env.TAG || 'A') + '/'); fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'A';
let IDS = (process.env.IDS || 'joan').split(',');
for (let k = 0; k < 120; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await sim(0.5);
await ev(fs.readFileSync(Q + 'qa_lib.js', 'utf8'));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } if (XM.player.flatGrip) XM.player.flatGrip.visible = false; });
const SC = (process.env.SCEN || 'idle,walk,run,turn,sit,habits,extreme,fling,carry').split(',');
const VIEWS = (process.env.VIEWS || 'front,side,back,q34').split(',');
const rec = []; const log = (o) => { rec.push(o); console.log('M', JSON.stringify(o)); };
const P0 = await ev(() => { const L = XM.room.lawn; const x = (L.x0 + L.x1) / 2, z = (L.z0 + L.z1) / 2, lx = L.x1 - L.x0, lz = L.z1 - L.z0; return { x, z, L: [lx, lz], yaw: lx > lz ? Math.PI / 2 : 0 }; });
console.log('LAWN', JSON.stringify(P0));
// one sample: numbers + the 4 views (+ close-ups)
const sample = async (id, scen, k, opts = {}) => {
  const m = await ev((id) => QA.measure(id), id);
  const hs = {};
  for (const v of (opts.views || VIEWS)) { const st = await ev(([id, v, w]) => { QA.frame(id, v, w); return QA.draw(id); }, [id, v, !!opts.world]); hs[v] = st; await shot(`${OUT}${TAG}_${id}_${scen}${k}_${v}`); }
  if (process.env.CU && opts.cu !== false && (k === 0 || opts.cu === true)) {
    const J = await ev((id) => { const j = (n, e) => QA.joint(id, n, e), r = QA.C(id).rag, mid = (a, b) => a.map((x, i) => (x + b[i]) / 2);
      return { handR: j('lArmR', 'b'), handL: j('lArmL', 'b'), face: j('head', 'b').map((x, i) => i === 1 ? x - 0.11 * r.height / 1.7 : x), feet: mid(j('lLegL', 'b'), j('lLegR', 'b')), pitL: j('uArmL', 'a'), crotch: mid(j('uLegL', 'a'), j('uLegR', 'a')), kneeL: j('lLegL', 'a'), elbowR: j('lArmR', 'a'), hem: mid(j('lLegL', 'a'), j('lLegR', 'a')) }; }, id);
    const CU = { handR: ['q34', 0.32], handL: [[-0.7, 0.2, 0.7], 0.32], face: ['front', 0.45], feet: ['q34', 0.8], pitL: [[0.8, -0.2, 0.5], 0.55], crotch: [[0.2, -0.25, 1], 0.7], kneeL: ['side', 0.6], elbowR: [[-0.6, 0.1, -0.7], 0.5], hem: ['q34b', 1.0] };
    for (const nm in CU) { const st = await ev(([id, at, v, d]) => { QA.aim(id, v, at, d, 30); return QA.draw(id); }, [id, J[nm], CU[nm][0], CU[nm][1]]); hs['cu_' + nm] = st; await shot(`${OUT}${TAG}_${id}_${scen}${k}_cu_${nm}`); }
  }
  log({ id, scen, k, ...m, holes: hs });
};
const step = (n) => ev((n) => { for (let i = 0; i < n; i++) XM.sim(1 / 30); }, n);
for (const id of IDS) {
  const t0 = Date.now();
  if (SC.includes('idle')) { await ev(([id, p]) => QA.solo(id, p.x, p.z, 0), [id, P0]); await step(40); for (let k = 0; k < 3; k++) { await step(25); await sample(id, 'idle', k); } }
  if (SC.includes('walk')) { await ev(([id, p]) => { const s = Math.sin(p.yaw), co = Math.cos(p.yaw), c = QA.solo(id, p.x - s * 4, p.z - co * 4, p.yaw); for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.goTo(p.x + s * 6, p.z + co * 6, 0.9); }, [id, P0]); await step(30); for (let k = 0; k < 3; k++) { await step(7); await sample(id, 'walk', k); } }
  if (SC.includes('run')) { await ev(([id, p]) => { const s = Math.sin(p.yaw), co = Math.cos(p.yaw), c = QA.solo(id, p.x - s * 5, p.z - co * 5, p.yaw); for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.goTo(p.x + s * 9, p.z + co * 9, 3.2); }, [id, P0]); await step(30); for (let k = 0; k < 3; k++) { await step(5); await sample(id, 'run', k); } }
  if (SC.includes('stop')) { await ev(([id, p]) => { const s = Math.sin(p.yaw), co = Math.cos(p.yaw), c = QA.solo(id, p.x - s * 2, p.z - co * 2, p.yaw); for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.goTo(p.x, p.z, 0.9); }, [id, P0]); for (let k = 0; k < 3; k++) { await step(k ? 6 : 20); await sample(id, 'stop', k); } }
  if (SC.includes('turn')) { await ev(([id, p]) => { const c = QA.solo(id, p.x, p.z, 0); for (let i = 0; i < 40; i++) XM.sim(1 / 30); c.faceYaw = 2.6; }, [id, P0]); for (let k = 0; k < 3; k++) { await step(5); await sample(id, 'turn', k); } }
  if (SC.includes('sit')) {
    const ok = await ev((id) => { const c = QA.solo(id, 0, 0, 0); const ss = XM.room.quiz.seats, s = ss[1] || ss[0]; const yaw = s.yaw ?? s.ry ?? 0; c.rag.placeAt(s.x + Math.sin(yaw) * 0.9, s.z + Math.cos(yaw) * 0.9, yaw); for (let i = 0; i < 20; i++) XM.sim(1 / 30);
      for (let k = 0; k < 200 && !c.seated; k++) { c.backTo(s.x, s.z, yaw, true); XM.sim(1 / 30); } return c.seated; }, id);
    await step(8); await sample(id, 'sitdown', 0); await step(40); for (let k = 0; k < 2; k++) { await step(20); await sample(id, 'sit', k); }
    await ev((id) => { const c = QA.C(id); if (XM.game.life) XM.game.life.standUp(c); else c.unseat(); }, id); for (let k = 0; k < 3; k++) { await step(7); await sample(id, 'standup', k); }
  }
  if (SC.includes('habits')) {
    const HS = (process.env.HAB || 'sip,laugh,yawn,stretch,scratch,wave,point,clap,talk').split(',');
    for (const hb of HS) {
      const r = await ev(([id, p, hb]) => { const c = QA.solo(id, p.x, p.z, 0); for (let i = 0; i < 30; i++) XM.sim(1 / 30); if (hb === 'talk') { c.say('chatter'); return 'talk'; } return XM.game.life.habits.start(c, hb, { keep: true }); }, [id, P0, hb]);
      if (!r) { console.log('NOHAB', id, hb); continue; }
      const dur = await ev((id) => { const h = QA.C(id).habit; return h ? h.dur : 3; }, id);
      for (let k = 0; k < 3; k++) { await step(Math.round(dur * 30 * (k ? 0.22 : 0.3))); await sample(id, 'h_' + hb, k, { cu: hb === 'sip' || hb === 'point' || hb === 'clap' }); }
    }
  }
  if (SC.includes('extreme')) {
    for (const [nm, P] of [['armsup', { uArmL: [0.15, 1, 0], uArmR: [-0.15, 1, 0], lArmL: [0.1, 1, 0.1], lArmR: [-0.1, 1, 0.1] }], ['armsfwd', { uArmL: [0, 0, 1], uArmR: [0, 0, 1], lArmL: [0, 0.2, 1], lArmR: [0, 0.2, 1] }], ['across', { uArmL: [-0.7, -0.2, 0.7], uArmR: [0.7, -0.2, 0.7], lArmL: [-1, 0.3, 0.1], lArmR: [1, 0.3, 0.1] }], ['stride', { uLegL: [0, -0.75, 0.66], lLegL: [0, -1, 0.15], uLegR: [0, -0.8, -0.6], lLegR: [0, -0.7, -0.7] }]]) {
      await ev(([id, p, P]) => { const c = QA.solo(id, p.x, p.z, 0); for (let i = 0; i < 20; i++) XM.sim(1 / 30); c.__xp = P;
        if (!c.__xpw) { c.__xpw = true; const f = c.personalityPose ? c.personalityPose.bind(c) : null; c.personalityPose = function (t) { f && f(t); if (this.__xp) for (const n in this.__xp) { const a = this.__xp[n]; this.rag.aim(n, a[0], a[1], a[2]); } }; } }, [id, P0, P]);
      for (let k = 0; k < 3; k++) { await step(k ? 10 : 30); await sample(id, 'x_' + nm, k, { cu: k === 0 }); }
      await ev((id) => { QA.C(id).__xp = null; }, id);
    }
  }
  if (SC.includes('fling')) {
    await ev(([id, p]) => { const c = QA.solo(id, p.x - Math.sin(p.yaw) * 4, p.z - Math.cos(p.yaw) * 4, p.yaw); for (let i = 0; i < 20; i++) XM.sim(1 / 30); c.knockOut('launched'); for (const pt of c.rag.list) pt.body.velocity.set(Math.sin(p.yaw) * 6, 6, Math.cos(p.yaw) * 6); }, [id, P0]);
    for (const [nm, n] of [['fly', 6], ['fly', 6], ['land', 14], ['lie', 40], ['lie', 20], ['getup', 45], ['getup', 25], ['getup', 30]]) { await step(n); await sample(id, 'fling_' + nm, rec.filter(x => x.id === id && x.scen === 'fling_' + nm).length, { world: true, cu: nm === 'lie' ? true : false }); }
  }
  if (SC.includes('carry')) {
    const ok = await ev(([id, p]) => { const c = QA.solo(id, p.x, p.z, 0); const pl = XM.player; pl.rig.position.x = p.x + 1.3; pl.rig.position.z = p.z; pl.resetHandHistory && pl.resetHandHistory(); for (let i = 0; i < 20; i++) XM.sim(1 / 30); if (!XM.game.carrier) return false; XM.game.carrier.grab(c); return true; }, [id, P0]);
    if (ok) { for (let k = 0; k < 3; k++) { await step(20); await sample(id, 'carry', k, { world: true }); } await ev(() => XM.game.carrier.drop()); await step(60); }
  }
  console.log('TIME', id, ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
fs.writeFileSync(`${Q}${TAG}_metrics.json`, JSON.stringify(rec));
