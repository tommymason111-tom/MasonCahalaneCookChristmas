// rig sheets: exploded parts, bind/stress poses, joint close-ups, stretch numbers. env IDS, TAG
const IDS = (process.env.IDS || 'joan').split(','), TAG = process.env.TAG || 'R';
for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)), IDS); if (ok) break; }
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } });
await ev(() => {
  const T = XM.THREE;
  const PART_OF = (nm) => { const s = /[LR]\d?$/.test(nm) ? nm.replace(/^.*?([LR])\d?$/, '$1') : '';
    if (/^(head|jaw|cheek)/.test(nm)) return 'head'; if (/^neck/.test(nm)) return 'neck'; if (/^(chest|breath|clavicle)/.test(nm)) return 'upper torso';
    if (/^(spine|belly)/.test(nm)) return 'lower torso'; if (/^(pelvis|hip)/.test(nm)) return 'pelvis'; if (/^skirt/.test(nm)) return 'skirt panel';
    if (/^(uArm|shoulder)/.test(nm)) return 'upper arm ' + s; if (/^(lArm|elbow|forearm|wristRoll)/.test(nm)) return 'forearm ' + s; if (/^(hand|wrist\d|meta)/.test(nm)) return 'hand ' + s; if (/^thumb/.test(nm)) return 'thumb ' + s;
    if (/^(index|middle)/.test(nm)) return 'fingers ' + s; if (/^ring/.test(nm)) return 'ring ' + s; if (/^pinky/.test(nm)) return 'pinky ' + s; if (/^(uLeg|thigh)/.test(nm)) return 'thigh ' + s; if (/^(lLeg|knee|patella|shin|ankleRoll)/.test(nm)) return 'shin ' + s;
    if (/^(foot|ankle\d)/.test(nm)) return 'foot ' + s; if (/^toes/.test(nm)) return 'toes ' + s; return 'other'; };
  const COL = { head: 0xf2c94c, neck: 0xf2994a, 'upper torso': 0xeb5757, 'lower torso': 0xbb6bd9, pelvis: 0x9b51e0, 'skirt panel': 0xff7eb6, 'upper arm': 0x2f80ed, forearm: 0x56ccf2, hand: 0x27ae60, fingers: 0x6fcf97, thumb: 0xf2994a, ring: 0xeb5757, pinky: 0x9b51e0, thigh: 0x219653, shin: 0x2d9cdb, foot: 0x828282, toes: 0x333333, other: 0xffffff };
  const colOf = (lab) => { const base = lab.replace(/ [LR]$/, ''); const c = new T.Color(COL[base] ?? 0xffffff); if (/ R$/.test(lab)) c.offsetHSL(0.04, 0, -0.12); return c; };
  const S = { scene: new T.Scene(), cam: new T.PerspectiveCamera(28, 1, 0.02, 50) };
  S.scene.background = new T.Color(0xf3f1ec); S.scene.add(new T.HemisphereLight(0xffffff, 0x8a8070, 2.2)); const dl = new T.DirectionalLight(0xffffff, 2.2); dl.position.set(1.5, 3, 4); S.scene.add(dl); const dl2 = new T.DirectionalLight(0xffffff, 0.9); dl2.position.set(-3, 2, -2); S.scene.add(dl2);
  const names = (r) => r.rig ? r.rig.spec.names : r.defs.map(d => d.name).concat((r.extraBones || []).map(e => ({ hand: 'hand', foot: 'foot', dress: 'skirt', fingers: 'fingers', middle: 'middle' }[e.kind] || e.kind) + (e.kind === 'dress' ? '' : e.name.slice(-1)) + (e.seg != null ? e.seg : '')));
  // a pose: local turns per part (relative to the parent part), hand/foot turns
  const setPose = (r, L = {}, hand = {}, foot = {}) => {
    const Q = {}, Dp = (nm, x, out) => { const d = r.parts[nm].def; return out.copy(x).sub(d.center).applyQuaternion(Q[nm]).add(r.parts[nm].__p); };
    for (const d of r.defs) { const nm = d.name, l = L[nm] || new T.Quaternion(); const p = r.parts[nm];
      if (!d.parent) { Q[nm] = l.clone(); p.__p = d.center.clone().sub(d.center).applyQuaternion(l).add(d.center); }
      else { Q[nm] = Q[d.parent].clone().multiply(l); const J = Dp(d.parent, d.a, new T.Vector3()); p.__p = d.center.clone().sub(d.a).applyQuaternion(Q[nm]).add(J); }
      p.body.position.set(p.__p.x, p.__p.y, p.__p.z); p.body.quaternion.set(Q[nm].x, Q[nm].y, Q[nm].z, Q[nm].w); }
    for (const nm in r.handPose || {}) { r.handPose[nm].q.copy(hand[nm] || new T.Quaternion()); r.handPose[nm].curl = 0; r.handPose[nm].mid = 0; }
    for (const nm in r.footPose || {}) r.footPose[nm].q.copy(foot[nm] || new T.Quaternion());
    if (r.rig) { r.rig.params.breath = 0.5; r.rig.belly.last = null; }
    r.sync(); if (r.rig) r.rig.update(0); r.group.updateMatrixWorld(true);
  };
  const qa = (x, y, z, a) => new T.Quaternion().setFromAxisAngle(new T.Vector3(x, y, z).normalize(), a);
  const STRESS = (r) => { const L = {
      chest: qa(1, 0, 0, 0.35).multiply(qa(0, 1, 0, 0.3)), head: qa(0, 1, 0, 0.6).multiply(qa(1, 0, 0, 0.25)),
      uArmL: qa(0, 0, 1, 1.25).multiply(qa(1, 0, 0, 0.5)), lArmL: qa(0, 1, 0, -1.75), uArmR: qa(0, 0, 1, 0.9).multiply(qa(0, 1, 0, 0.9)), lArmR: qa(0, 1, 0, 1.4),
      uLegL: qa(1, 0, 0, -1.3), lLegL: qa(1, 0, 0, 1.7), uLegR: qa(1, 0, 0, 0.35).multiply(qa(0, 0, 1, -0.3)), lLegR: qa(1, 0, 0, 0.4) };
    return [L, { lArmL: qa(1, 0, 0, 1.5), lArmR: qa(1, 0, 0, -1.4) }, { lLegL: qa(1, 0, 0, 0.4), lLegR: qa(1, 0, 0, -0.5) }]; };
  const RAISE = () => [{ uArmL: qa(0, 0, 1, 1.4), uArmR: qa(0, 0, 1, -1.4), lArmL: qa(0, 0, 1, 0.25), lArmR: qa(0, 0, 1, -0.25) }, {}, {}];
  const DOWN = () => [{ uArmL: qa(0, 0, 1, -1.3), uArmR: qa(0, 0, 1, 1.3), lArmL: qa(0, 1, 0, -0.3), lArmR: qa(0, 1, 0, 0.3) }, {}, {}];
  // the stretch: skinned edge length / rest length, per label (99th percentile of the worse of stretch and squash)
  const stretch = (r, geo) => { const m = r.mesh, pos = geo.attributes.position, idx = geo.index.array, h = r.height, d = (n) => r.parts[n].def;
    const J = { shoulder: [d('uArmL').a, d('uArmR').a], elbow: [d('lArmL').a, d('lArmR').a], wrist: r.handAxes ? [r.handAxes.lArmL.wrist, r.handAxes.lArmR.wrist] : [], waist: [d('chest').a], neck: [d('head').a], hip: [d('uLegL').a, d('uLegR').a], knee: [d('lLegL').a, d('lLegR').a], ankle: r.footAxes ? [r.footAxes.lLegL.ankle, r.footAxes.lLegR.ankle] : [] };
    const P = []; const cur = (i) => P[i] || (P[i] = m.getVertexPosition(i, new T.Vector3()).applyMatrix4(m.matrixWorld)); const mid = new T.Vector3();
    const per = {}; for (let f = 0; f < idx.length; f += 3) for (let e = 0; e < 3; e++) { const a = idx[f + e], b = idx[f + (e + 1) % 3]; const r0 = Math.hypot(pos.getX(a) - pos.getX(b), pos.getY(a) - pos.getY(b), pos.getZ(a) - pos.getZ(b)); if (r0 < 0.006 * h) continue;
      mid.set((pos.getX(a) + pos.getX(b)) / 2, (pos.getY(a) + pos.getY(b)) / 2, (pos.getZ(a) + pos.getZ(b)) / 2); let L = null; for (const k in J) for (const p of J[k]) if (p && mid.distanceTo(p) < 0.09 * h) L = k; if (!L) continue;
      const k = cur(a).distanceTo(cur(b)) / r0, bad = Math.max(k, 1 / Math.max(k, 1e-3)); (per[L] || (per[L] = [])).push(bad); if (L === 'elbow' && bad > 2 && window.__dbgE) { const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, N = names(r), nm = (v) => [0,1,2,3].filter(j => sw.getComponent(v, j) > 0.05).map(j => N[si.getComponent(v, j)] + sw.getComponent(v, j).toFixed(2)).join(','); window.__dbgE.push(bad.toFixed(1) + ' ' + nm(a) + ' | ' + nm(b) + ' @' + [pos.getX(a), pos.getY(a), pos.getZ(a)].map(x => x.toFixed(2)).join(',')); } }
    const out = {}; for (const L in per) { const a = per[L].sort((x, y) => x - y); out[L] = +a[Math.floor(a.length * 0.98)].toFixed(2) + '/' + (100 * a.filter(x => x > 1.5).length / a.length).toFixed(1) + '%'; } return out; };
  window.__RS = { T, S, setPose, STRESS, RAISE, DOWN, stretch, names, PART_OF, colOf,
    enter(id) { const c = XM.cast.find(c => c.id === id), r = c.rag; c.active = false; this.c = c; this.r = r; this.home = r.group.parent; S.scene.add(r.group); if (r.qlod) r.mesh.geometry = r.qlod.levels[0].geo; for (const sh of [r.shoes, r.uniform]) if (sh) sh.visible = true;
      const geo = r.mesh.geometry, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, N = names(r), lab = [];
      for (let i = 0; i < si.count; i++) { let b = 0, w = -1; for (let j = 0; j < 4; j++) if (sw.getComponent(i, j) > w) { w = sw.getComponent(i, j); b = si.getComponent(i, j); } lab.push(PART_OF(N[b] || '')); }
      this.lab = lab; const col = new Float32Array(si.count * 3); lab.forEach((L, i) => { const c = colOf(L); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; });
      const g2 = geo.clone(); g2.setAttribute('color', new T.BufferAttribute(col, 3)); g2.morphAttributes = {};
      const cm = new T.SkinnedMesh(g2, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); cm.frustumCulled = false; r.group.add(cm); cm.bind(r.mesh.skeleton, r.mesh.bindMatrix); cm.visible = false; this.cm = cm;
      // the exploded parts: each triangle with its part, the parts pushed out from the middle of the body
      const ng = geo.index ? geo.toNonIndexed() : geo.clone(), P = ng.attributes.position, n = P.count, tl = []; const ix = geo.index ? geo.index.array : null;
      const groups = {}; for (let t = 0; t < n / 3; t++) { const vs = ix ? [ix[t * 3], ix[t * 3 + 1], ix[t * 3 + 2]] : [t * 3, t * 3 + 1, t * 3 + 2]; const L = lab[vs[0]] === lab[vs[1]] || lab[vs[0]] === lab[vs[2]] ? lab[vs[0]] : lab[vs[1]]; tl.push(L);
        const g = groups[L] || (groups[L] = new T.Vector3()); g.w = (g.w || 0) + 3; for (let e = 0; e < 3; e++) g.add(new T.Vector3(P.getX(t * 3 + e), P.getY(t * 3 + e), P.getZ(t * 3 + e))); }
      const mid = r.parts.chest.def.a.clone(); for (const L in groups) groups[L].divideScalar(groups[L].w);
      const ec = new Float32Array(n * 3); const ex = (k) => { const g = ng.clone(); const Q = g.attributes.position; for (let t = 0; t < n / 3; t++) { const L = tl[t], o = groups[L].clone().sub(mid).multiplyScalar(k); o.y *= 1.1;
          for (let e = 0; e < 3; e++) { const v = t * 3 + e; Q.setXYZ(v, Q.getX(v) + o.x, Q.getY(v) + o.y, Q.getZ(v) + o.z); const c = colOf(L); ec[v * 3] = c.r; ec[v * 3 + 1] = c.g; ec[v * 3 + 2] = c.b; } }
        g.setAttribute('color', new T.BufferAttribute(ec.slice(), 3)); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); g.morphAttributes = {}; g.computeVertexNormals(); return g; };
      const eg = ex(0.55); this.exC = new T.Mesh(eg, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); this.exT = new T.Mesh(eg, new T.MeshStandardMaterial({ map: r.mesh.material.map || null, roughness: 0.8, side: T.DoubleSide }));
      this.exC.visible = this.exT.visible = false; S.scene.add(this.exC, this.exT);
      this.labs = Object.keys(groups).sort(); return { h: r.height, labs: this.labs }; },
    leave() { const r = this.r; this.home.add(r.group); r.group.remove(this.cm); S.scene.remove(this.exC, this.exT); },
    show(what) { const r = this.r; r.mesh.visible = what === 'tex'; this.cm.visible = what === 'col'; this.exC.visible = what === 'exC'; this.exT.visible = what === 'exT'; for (const sh of [r.shoes, r.uniform]) if (sh) sh.visible = what === 'tex'; },
    view(eye, at, fov = 28) { S.cam.fov = fov; S.cam.aspect = 1; S.cam.updateProjectionMatrix(); S.cam.position.set(...eye); S.cam.lookAt(...at); XM.renderer.setRenderTarget(null); XM.renderer.render(S.scene, S.cam); },
    joint(nm, end) { const r = this.r, p = r.parts[nm], d = p.def, b = p.body; return d[end].clone().sub(d.center).applyQuaternion(new T.Quaternion(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w)).add(new T.Vector3(b.position.x, b.position.y, b.position.z)).toArray(); },
  };
});
for (const id of IDS) {
  const info = await ev((id) => __RS.enter(id), id); const h = info.h, cy = h / 2, D = h * 2.9;
  const V = async (name, what, eye, at, fov) => { if (process.env.NOSHOT) return; await ev(([w, e, a, f]) => { __RS.show(w); __RS.view(e, a, f); }, [what, eye, at, fov]); await shot(`${TAG}_${id}_${name}`); };
  if (process.env.FACE) {
    const F = await ev(() => { const R = __RS, r = R.r; R.setPose(r); const h = r.parts.head.def; return { y: (h.a.y + h.b.y) / 2, z: h.a.z, f: r.faceRig, sh: r.parts.uArmL.def.a.toArray() }; });
    for (const j of [0, 0.5, 1]) { await ev((j) => { const r = __RS.r; r.rig.params.jaw = j; r.sync(); }, j); await V('jaw' + j, 'tex', [0.05, F.y, F.z + 0.55], [0, F.y, F.z], 26); await V('jawside' + j, 'tex', [0.5, F.y, F.z + 0.25], [0, F.y, F.z], 26); }
    await ev(() => { const r = __RS.r, T = __RS.T; r.rig.params.jaw = 0; r.rig.pose.clavicleL = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), 0.3); r.rig.pose.clavicleR = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -0.3); r.sync(); });
    await V('shrug', 'tex', [0, F.sh[1], 1.4], [0, F.sh[1], 0], 34); await V('shrug_c', 'col', [0, F.sh[1], 1.4], [0, F.sh[1], 0], 34);
    await ev(() => { const r = __RS.r; r.rig.pose = {}; r.sync(); }); await V('noshrug', 'tex', [0, F.sh[1], 1.4], [0, F.sh[1], 0], 34);
    console.log('FACE', id, JSON.stringify(F.f)); await ev(() => __RS.leave()); continue;
  }
  if (process.env.HANDS) {
    for (const c of [0, 0.5, 1]) { const H = await ev((c) => { const R = __RS, r = R.r; R.setPose(R.r); for (const k in r.handPose) { r.handPose[k].curl = c; r.handPose[k].mid = c; } r.sync(); r.group.updateMatrixWorld(true);
        const a = r.handAxes.lArmL; return { K: a.knuckle.toArray(), palm: a.palm.toArray(), w: a.width.toArray(), al: a.along.toArray() }; }, c);
      const e = (k, m) => H.K.map((x, i) => x + (H.palm[i] * k + H.w[i] * 0.4 * Math.abs(k) - H.al[i] * 0.3 * Math.abs(k)) * m);
      for (const [nm, k] of [['palm', 1], ['back', -1]]) { await V(`hand_${nm}_${c}`, 'tex', e(k, 0.28), H.K, 30); await V(`hand_${nm}_${c}_c`, 'col', e(k, 0.28), H.K, 30); } }
    const fr = await ev(() => JSON.stringify(__RS.r.fingerRig && __RS.r.fingerRig.lArmL && { th: !!__RS.r.fingerRig.lArmL.thumb, len: __RS.r.fingerRig.lArmL.thumb && __RS.r.fingerRig.lArmL.thumb.len.toFixed(3), fl: __RS.r.fingerRig.lArmL.fl.toFixed(3), n: __RS.r.rig && __RS.r.rig.spec.names.length }));
    console.log('HANDS', id, fr); await ev(() => __RS.leave()); continue;
  }
  await ev(() => { const R = __RS; R.setPose(R.r); });
  const dz = h * 3.6;
  await V('exC_front', 'exC', [0, cy, dz], [0, cy, 0], 34); await V('exC_side', 'exC', [dz, cy, 0], [0, cy, 0], 34); await V('exT_front', 'exT', [0, cy, dz], [0, cy, 0], 34);
  await V('bind_front', 'tex', [0, cy, D], [0, cy, 0]); await V('bind_col', 'col', [0, cy, D], [0, cy, 0]);
  const st = {};
  for (const [pn, fn] of (process.env.DBGE ? [['raise', 'RAISE']] : [['raise', 'RAISE'], ['down', 'DOWN'], ['stress', 'STRESS']])) { if (process.env.DBGE) await ev(() => { window.__dbgE = []; });
    const s = await ev(([fn]) => { const R = __RS; const [L, hd, ft] = R[fn](R.r); R.setPose(R.r, L, hd, ft); return R.stretch(R.r, R.r.mesh.geometry); }, [fn]); st[pn] = s;
    await V(pn + '_front', 'tex', [0, cy, D], [0, cy, 0]); await V(pn + '_side', 'tex', [D * 0.8, cy, D * 0.6], [0, cy, 0]); await V(pn + '_col', 'col', [D * 0.5, cy, D * 0.85], [0, cy, 0]);
    if (pn === 'stress') { const J = await ev(() => { const R = __RS; return { sh: R.joint('uArmL', 'a'), el: R.joint('lArmL', 'a'), wr: R.joint('lArmL', 'b'), hip: R.joint('uLegL', 'a'), kn: R.joint('lLegL', 'a'), shR: R.joint('uArmR', 'a'), elR: R.joint('lArmR', 'a'), knR: R.joint('lLegR', 'a') }; });
      const cu = async (nm, j, off, what = 'tex') => { const e = [j[0] + off[0] * h, j[1] + off[1] * h, j[2] + off[2] * h]; await V('cu_' + nm + (what === 'col' ? '_c' : ''), what, e, j, 22); };
      await cu('shoulder', J.sh, [0.25, 0.1, 0.35]); await cu('elbow', J.el, [0.15, 0.25, 0.3]); await cu('wrist', J.wr, [0.1, 0.15, 0.35]); await cu('hip', J.hip, [0.3, 0.05, 0.4]); await cu('knee', J.kn, [0.35, 0.1, 0.25]); await cu('hem', J.knR, [-0.2, 0.05, 0.4]); await cu('shoulderR', J.shR, [-0.3, 0.1, 0.3]); await cu('elbowR', J.elR, [-0.15, 0.2, 0.35]);
      await cu('shoulder', J.sh, [0.25, 0.1, 0.35], 'col'); await cu('elbow', J.el, [0.15, 0.25, 0.3], 'col'); await cu('knee', J.kn, [0.35, 0.1, 0.25], 'col'); await cu('hip', J.hip, [0.3, 0.05, 0.4], 'col'); }
  }
  if (process.env.DBGE) console.log('DBGE', await ev(() => { const a = window.__dbgE || []; const c = {}; for (const x of a) { const k = x.split(' @')[0].replace(/^[\d.]+ /, '').replace(/\d\.\d\d/g, ''); c[k] = (c[k] || 0) + 1; } return JSON.stringify(Object.entries(c).sort((p, q) => q[1] - p[1]).slice(0, 12)) + ' ' + a.slice(0, 5).join(' ;; '); }));
  console.log('HEM', id, await ev(() => __RS.r.hemSeamTris)); console.log('STRETCH', id, JSON.stringify(st), 'LABELS', info.labs.join('|'));
  await ev(() => __RS.leave());
}
