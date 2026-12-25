// in-page QA library: window.QA. Isolated renders on magenta (layer 7), hole finding, stretch / shard / NaN measures.
(() => {
  const T = XM.THREE, R = XM.renderer, L7 = 7;
  const PART = (nm) => { const s = /[LR]\d?$/.test(nm) ? nm.replace(/^.*?([LR])\d?$/, '$1') : ''; nm = nm.replace(/_\d+$/, '');
    if (/^(head|jaw|cheek)/.test(nm)) return 'head'; if (/^neck/.test(nm)) return 'neck'; if (/^(chest|breath|clavicle)/.test(nm)) return 'chest';
    if (/^(spine|belly)/.test(nm)) return 'waist'; if (/^(pelvis|hip)/.test(nm)) return 'hips'; if (/^skirt/.test(nm)) return 'skirt';
    if (/^(uArm|shoulder)/.test(nm)) return 'uarm'; if (/^(lArm|elbow|forearm|wristRoll)/.test(nm)) return 'farm'; if (/^(hand|wrist\d|meta)/.test(nm)) return 'hand'; if (/^thumb/.test(nm)) return 'finger';
    if (/^(index|middle|ring|pinky)/.test(nm)) return 'finger'; if (/^(uLeg|thigh)/.test(nm)) return 'thigh'; if (/^(lLeg|knee|patella|shin|ankleRoll)/.test(nm)) return 'shin';
    if (/^(foot|ankle\d|toes)/.test(nm)) return 'foot'; return 'other'; };
  const lights = [new T.HemisphereLight(0xffffff, 0x8a8070, 2.0), new T.DirectionalLight(0xffffff, 2.0), new T.DirectionalLight(0xffffff, 0.8)];
  lights[1].position.set(1.5, 3, 4); lights[2].position.set(-3, 2, -2);
  for (const l of lights) { l.layers.set(L7); XM.scene.add(l); }
  const cam = new T.PerspectiveCamera(30, 1, 0.01, 60); cam.layers.set(L7);
  const MAG = new T.Color(1, 0, 1);
  const rt = new T.WebGLRenderTarget(1, 1, { samples: 0 });
  const ovB = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide });       // true gaps
  const ovF = new T.MeshBasicMaterial({ color: 0xffffff, side: T.FrontSide });        // gaps + inside-out
  const C = (id) => XM.cast.find(c => c.id === id);
  const tagged = new Set();
  function tag(c, on) {
    const objs = [c.rag.group]; for (const k in (c.props || {})) objs.push(c.props[k]); if (c.stick) objs.push(c.stick.mesh); if (c.heldItem) objs.push(c.heldItem);
    for (const o of objs) o.traverse(x => { if (on) x.layers.enable(L7); else x.layers.disable(L7); });
  }
  const geoCache = new WeakMap();
  function edgesOf(geo) { let e = geoCache.get(geo); if (e) return e; const idx = geo.index.array, set = new Set(), out = [];
    for (let f = 0; f < idx.length; f += 3) for (let k = 0; k < 3; k++) { let a = idx[f + k], b = idx[f + (k + 1) % 3]; if (a > b) [a, b] = [b, a]; const key = a * 1048576 + b; if (set.has(key)) continue; set.add(key); out.push(a, b); }
    e = new Uint32Array(out); geoCache.set(geo, e); return e; }
  function skinned(m) { // world positions of every vertex, as drawn
    m.updateMatrixWorld(true); m.skeleton.update(); const g = m.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, n = P.count, BM = m.skeleton.boneMatrices;
    const bm = m.bindMatrix.elements, bi = m.bindMatrixInverse.elements, mw = new T.Matrix4().multiplyMatrices(m.matrixWorld, m.bindMatrixInverse).elements;
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const x0 = P.getX(i), y0 = P.getY(i), z0 = P.getZ(i);
      const x = bm[0] * x0 + bm[4] * y0 + bm[8] * z0 + bm[12], y = bm[1] * x0 + bm[5] * y0 + bm[9] * z0 + bm[13], z = bm[2] * x0 + bm[6] * y0 + bm[10] * z0 + bm[14];
      let sx = 0, sy = 0, sz = 0;
      for (let j = 0; j < 4; j++) { const w = SW.getComponent(i, j); if (!w) continue; const o = SI.getComponent(i, j) * 16;
        sx += w * (BM[o] * x + BM[o + 4] * y + BM[o + 8] * z + BM[o + 12]); sy += w * (BM[o + 1] * x + BM[o + 5] * y + BM[o + 9] * z + BM[o + 13]); sz += w * (BM[o + 2] * x + BM[o + 6] * y + BM[o + 10] * z + BM[o + 14]); }
      out[i * 3] = mw[0] * sx + mw[4] * sy + mw[8] * sz + mw[12]; out[i * 3 + 1] = mw[1] * sx + mw[5] * sy + mw[9] * sz + mw[13]; out[i * 3 + 2] = mw[2] * sx + mw[6] * sy + mw[10] * sz + mw[14]; }
    return out; }
  function labels(r) { const g = r.mesh.geometry; if (g.userData.__qaLab) return g.userData.__qaLab; const SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = r.rig ? r.rig.spec.names : null, lab = new Array(SI.count);
    for (let i = 0; i < SI.count; i++) { let b = 0, w = -1; for (let j = 0; j < 4; j++) if (SW.getComponent(i, j) > w) { w = SW.getComponent(i, j); b = SI.getComponent(i, j); } lab[i] = N ? PART(N[b] || '') : 'b' + b; }
    g.userData.__qaLab = lab; return lab; }
  // stretch: every edge (rest >= 0.4% of height) now / at rest; p98 per region, max, edges > 2.5x; NaNs
  function measure(id) { const c = C(id), r = c.rag, m = r.mesh, g = m.geometry, P = g.attributes.position, E = edgesOf(g), W = skinned(m), lab = labels(r);
    // (the group's scale: rest lengths in the model's own units times the mesh's world scale)
    const ws = new T.Vector3(); m.matrixWorld.decompose(new T.Vector3(), new T.Quaternion(), ws); const sc = ws.x;
    let nan = 0; for (let i = 0; i < W.length; i++) if (!Number.isFinite(W[i])) { nan++; }
    const per = {}, all = [], sq = [], h = r.height || 1.7; let worst = 0, wi = -1, bad = 0; const badAt = {};
    for (let k = 0; k < E.length; k += 2) { const a = E[k], b = E[k + 1];
      const r0 = Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b), P.getZ(a) - P.getZ(b)) * sc; if (r0 < 0.004 * h) continue;
      const r1 = Math.hypot(W[a * 3] - W[b * 3], W[a * 3 + 1] - W[b * 3 + 1], W[a * 3 + 2] - W[b * 3 + 2]); const q = r1 / r0, v = q; sq.push(1 / Math.max(q, 1e-3));
      const L = lab[a] === lab[b] ? lab[a] : lab[a] + '/' + lab[b]; const LL = lab[a];
      (per[LL] || (per[LL] = [])).push(v); all.push(v); if (v > worst) { worst = v; wi = a; } if (v > 2.5) { bad++; badAt[L] = (badAt[L] || 0) + 1; } }
    const p = (A, f) => { A.sort((x, y) => x - y); return +A[Math.min(A.length - 1, Math.floor(A.length * f))].toFixed(2); };
    const reg = {}; for (const k in per) reg[k] = p(per[k], 0.98);
    return { p98: p(all, 0.98), sq98: p(sq, 0.98), max: +worst.toFixed(2), at: wi >= 0 ? [W[wi * 3], W[wi * 3 + 1], W[wi * 3 + 2]].map(x => +x.toFixed(3)) : null, atLab: wi >= 0 ? lab[wi] : '', bad, badAt, nan, reg }; }
  // the person's box (world), from their skinned points (or the parts)
  function box(id) { const c = C(id), r = c.rag, b = new T.Box3(); for (const p of r.list) b.expandByPoint(new T.Vector3(p.body.position.x, p.body.position.y, p.body.position.z)); b.expandByScalar(0.25); return b; }
  // enclosed magenta components in an RGBA buffer (y down or up doesn't matter)
  function holes(buf, w, h, maxA) { const N = w * h, mag = new Uint8Array(N); for (let i = 0; i < N; i++) { const o = i * 4; mag[i] = buf[o] > 200 && buf[o + 1] < 60 && buf[o + 2] > 200 ? 1 : 0; }
    const seen = new Uint8Array(N), st = []; const push = (i) => { if (mag[i] && !seen[i]) { seen[i] = 1; st.push(i); } };
    for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); } for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (st.length) { const i = st.pop(), x = i % w, y = (i / w) | 0; if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (y > 0) push(i - w); if (y < h - 1) push(i + w); }
    let fg = 0; for (let i = 0; i < N; i++) if (!mag[i]) fg++;
    const comps = []; for (let i = 0; i < N; i++) { if (!mag[i] || seen[i]) continue; let a = 0, sx = 0, sy = 0; seen[i] = 1; st.push(i);
      while (st.length) { const j = st.pop(), x = j % w, y = (j / w) | 0; a++; sx += x; sy += y; if (x > 0) push(j - 1); if (x < w - 1) push(j + 1); if (y > 0) push(j - w); if (y < h - 1) push(j + w); }
      if (a <= maxA) comps.push([a, Math.round(sx / a), Math.round(h - 1 - sy / a)]); }
    comps.sort((p, q) => q[0] - p[0]); return { fg, n: comps.length, px: comps.reduce((s, c) => s + c[0], 0), top: comps.slice(0, 6) }; }
  // see-through: the game's render shows the background where the double-sided one has the person (looking at the inside of
  // the skin through a hole or past an open edge): components of 3+ px, [area, x, y (from the top)] in the 512 frame
  function seeThrough(g, d, w, h) { const N = w * h, m = new Uint8Array(N); const isM = (b, o) => b[o] > 200 && b[o + 1] < 60 && b[o + 2] > 200; let fg = 0;
    for (let i = 0; i < N; i++) { const o = i * 4; if (!isM(d, o)) fg++; m[i] = isM(g, o) && !isM(d, o) ? 1 : 0; }
    const st = [], comps = []; for (let i = 0; i < N; i++) { if (m[i] !== 1) continue; let a = 0, sx = 0, sy = 0; m[i] = 2; st.push(i);
      while (st.length) { const j = st.pop(), x = j % w, y = (j / w) | 0; a++; sx += x; sy += y; for (const k of [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, y > 0 ? j - w : -1, y < h - 1 ? j + w : -1]) if (k >= 0 && m[k] === 1) { m[k] = 2; st.push(k); } }
      if (a >= 3) comps.push([a, Math.round(sx / a), Math.round(h - 1 - sy / a)]); }
    comps.sort((p, q) => q[0] - p[0]); return { fg, px: comps.reduce((s, c) => s + c[0], 0), n: comps.length, top: comps.slice(0, 12) }; }
  const views = { front: [0, 0, 1], back: [0, 0, -1], side: [1, 0, 0], q34: [0.7, 0, 0.7], sideR: [-1, 0, 0], q34b: [-0.6, 0, -0.75] };
  window.QA = { cam,
    // lower body only: p98 / p99.5 / max stretch, edges > 2 and > 2.5 (hips, thighs, shins, skirt chains)
    low(id) { XM.scene.updateMatrixWorld(true); const c = C(id), r = c.rag, m = r.mesh, g = m.geometry, P = g.attributes.position, E = edgesOf(g), W = skinned(m), lab = labels(r);
      const ws = new T.Vector3(); m.matrixWorld.decompose(new T.Vector3(), new T.Quaternion(), ws); const sc = ws.x, h = r.height || 1.7, A = [], LO = new Set(['hips', 'thigh', 'shin', 'skirt']); let b2 = 0, b25 = 0, mx = 0;
      for (let k = 0; k < E.length; k += 2) { const a = E[k], b = E[k + 1]; if (!LO.has(lab[a]) && !LO.has(lab[b])) continue; const r0 = Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b), P.getZ(a) - P.getZ(b)) * sc; if (r0 < 0.004 * h) continue;
        const q = Math.hypot(W[a * 3] - W[b * 3], W[a * 3 + 1] - W[b * 3 + 1], W[a * 3 + 2] - W[b * 3 + 2]) / r0; if (!Number.isFinite(q)) continue; A.push(q); if (q > 2) b2++; if (q > 2.5) b25++; if (q > mx) mx = q; }
      const ex = {}; for (const xm of r.group.children) { if (!xm.isSkinnedMesh || xm === m || !/^(skirt|legs|underlay)$/.test(xm.name)) continue; const XP = xm.geometry.attributes.position, RP = xm.userData.rest || XP.array, XE = edgesOf(xm.geometry), XW = skinned(xm), B = []; let xb = 0, xmx = 0;
        for (let k = 0; k < XE.length; k += 2) { const a = XE[k], b = XE[k + 1], r0 = Math.hypot(RP[a * 3] - RP[b * 3], RP[a * 3 + 1] - RP[b * 3 + 1], RP[a * 3 + 2] - RP[b * 3 + 2]) * sc; if (r0 < 0.004 * h) continue;
          const q = Math.hypot(XW[a * 3] - XW[b * 3], XW[a * 3 + 1] - XW[b * 3 + 1], XW[a * 3 + 2] - XW[b * 3 + 2]) / r0; if (!Number.isFinite(q)) continue; A.push(q); B.push(q); if (q > 2) b2++; if (q > 2.5) { b25++; xb++; } if (q > mx) mx = q; if (q > xmx) xmx = q; }
        B.sort((x, y) => x - y); ex[xm.name] = { p98: +B[Math.floor(B.length * 0.98)].toFixed(3), max: +xmx.toFixed(2), b25: xb, n: B.length }; }
      A.sort((x, y) => x - y); const p = (f) => +A[Math.min(A.length - 1, Math.floor(A.length * f))].toFixed(3); return { p98: p(0.98), p995: p(0.995), max: +mx.toFixed(2), b2, b25, n: A.length, ex }; },
    // enclosed magenta (see-through) in the game's own render, small components only (< maxA px of the 512 frame)
    mag(id, maxA = 600) { const c = C(id), sc = XM.scene, bg = sc.background, fog = sc.fog; tag(c, true); sc.background = MAG; sc.fog = null; let out;
      try { const w = Math.min(512, innerWidth), h = Math.min(512, innerHeight); rt.setSize(w, h); const g = new Uint8Array(w * h * 4); R.setRenderTarget(rt); R.clear(); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, w, h, g); out = holes(g, w, h, maxA); R.setRenderTarget(null); R.render(sc, cam); }
      finally { sc.background = bg; sc.fog = fog; tag(c, false); R.setRenderTarget(null); } return { px: out.px, n: out.n, fg: out.fg }; },
    C, measure, box, PART, skinned,
    // the edges stretched past thr, drawn as green lines over the person (layer 7) until edgeOff()
    edgeViz(id, thr = 2.5, onlyLab = null) { this.edgeOff(); const c = C(id), r = c.rag, m = r.mesh, g = m.geometry, P = g.attributes.position, E = edgesOf(g), W = skinned(m), lab = labels(r);
      const ws = new T.Vector3(); m.matrixWorld.decompose(new T.Vector3(), new T.Quaternion(), ws); const sc = ws.x, h = r.height || 1.7, pts = [], info = {};
      for (let k = 0; k < E.length; k += 2) { const a = E[k], b = E[k + 1]; const r0 = Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b), P.getZ(a) - P.getZ(b)) * sc; if (r0 < 0.004 * h) continue;
        const r1 = Math.hypot(W[a * 3] - W[b * 3], W[a * 3 + 1] - W[b * 3 + 1], W[a * 3 + 2] - W[b * 3 + 2]); if (r1 / r0 < thr) continue; if (onlyLab && lab[a] !== onlyLab && lab[b] !== onlyLab) continue;
        pts.push(W[a * 3], W[a * 3 + 1], W[a * 3 + 2], W[b * 3], W[b * 3 + 1], W[b * 3 + 2]); const L = lab[a] + '/' + lab[b]; info[L] = (info[L] || 0) + 1; }
      const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); const ls = new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x00ff00, depthTest: false })); ls.layers.set(L7); ls.renderOrder = 999; XM.scene.add(ls); this._viz = ls; return { n: pts.length / 6, info }; },
    edgeOff() { if (this._viz) { XM.scene.remove(this._viz); this._viz.geometry.dispose(); this._viz = null; } },
    // the bones carrying a rest point near p (bind pose metres): names and weights, for debugging
    near(id, p, rad = 0.02, n = 8) { const r = C(id).rag, g = r.mesh.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = r.rig ? r.rig.spec.names : [], out = [];
      for (let i = 0; i < P.count && out.length < n; i++) { if (Math.hypot(P.getX(i) - p[0], P.getY(i) - p[1], P.getZ(i) - p[2]) > rad) continue; const w = []; for (let j = 0; j < 4; j++) if (SW.getComponent(i, j) > 0.01) w.push(N[SI.getComponent(i, j)] + ':' + SW.getComponent(i, j).toFixed(2)); out.push(i + ' ' + w.join(',')); } return out; },
    // the worst stretched edges: rest points, their bones (debug)
    worst(id, n = 20, thr = 2, onlyLab = null) { const c = C(id), r = c.rag, m = r.mesh, g = m.geometry, P = g.attributes.position, E = edgesOf(g), W = skinned(m), lab = labels(r), SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = r.rig ? r.rig.spec.names : [];
      const ws = new T.Vector3(); m.matrixWorld.decompose(new T.Vector3(), new T.Quaternion(), ws); const sc = ws.x, h = r.height || 1.7, L = [], H = r.hemRing;
      const wt = (i) => { const w = []; for (let j = 0; j < 4; j++) if (SW.getComponent(i, j) > 0.02) w.push(N[SI.getComponent(i, j)] + ':' + SW.getComponent(i, j).toFixed(2)); return w.join(','); };
      const rp = (i) => [P.getX(i), P.getY(i), P.getZ(i)].map(x => +(x * sc).toFixed(3)).concat(H ? [+Math.hypot(P.getX(i) * sc - H.c[0], P.getZ(i) * sc - H.c[1]).toFixed(3)] : []);
      for (let k = 0; k < E.length; k += 2) { const a = E[k], b = E[k + 1]; const r0 = Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b), P.getZ(a) - P.getZ(b)) * sc; if (r0 < 0.004 * h) continue;
        const q = Math.hypot(W[a * 3] - W[b * 3], W[a * 3 + 1] - W[b * 3 + 1], W[a * 3 + 2] - W[b * 3 + 2]) / r0; if (q < thr) continue; if (onlyLab === 'low' ? !(/hips|thigh|shin|skirt/.test(lab[a]) || /hips|thigh|shin|skirt/.test(lab[b])) : onlyLab && lab[a] !== onlyLab && lab[b] !== onlyLab) continue; L.push([q, a, b]); }
      L.sort((x, y) => y[0] - x[0]); return { n: L.length, hemC: H && H.c, ys: H && H.ys, top: L.slice(0, n).map(([q, a, b]) => q.toFixed(2) + ' | ' + rp(a) + ' ' + wt(a) + ' | ' + rp(b) + ' ' + wt(b)) }; },
    hold(id) { const c = C(id); if (c.rag.rig) c.rag.rig.drawnAt = 1e15; },
    // aim the camera: at a world point `at`, from direction d (person-relative: rotated by the person's yaw unless world), distance dist
    aim(id, view, at, dist, fov = 30, world = false) { const c = C(id), yaw = c.rag.yaw || 0; let d = typeof view === 'string' ? views[view] : view; d = new T.Vector3(...d);
      if (!world) d.applyAxisAngle(new T.Vector3(0, 1, 0), yaw); d.normalize(); cam.fov = fov; cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
      cam.position.set(at[0] + d.x * dist, at[1] + d.y * dist + (d.y === 0 ? 0.08 * dist : 0), at[2] + d.z * dist); cam.lookAt(at[0], at[1], at[2]); },
    // the whole person in frame from a view
    frame(id, view, world = false, k = 1) { const b = box(id), ctr = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()); const H = Math.max(s.y, 0.6 * Math.max(s.x, s.z)) * k; this.aim(id, view, ctr.toArray(), H / (2 * Math.tan(15 * Math.PI / 180)) * 1.15, 30, world); },
    // draw: the person alone on magenta (the game's own materials), to the screen; then (stats) the hole tests off screen
    draw(id, stats = true) { const c = C(id), sc = XM.scene, bg = sc.background, fog = sc.fog; tag(c, true); sc.background = MAG; sc.fog = null; R.setRenderTarget(null);
      let out = null;
      try { R.render(sc, cam);
        if (stats) { const w = Math.min(512, innerWidth), h = Math.min(512, innerHeight); rt.setSize(w, h); const g = new Uint8Array(w * h * 4), d = new Uint8Array(w * h * 4);
          sc.overrideMaterial = null; R.setRenderTarget(rt); R.clear(); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, w, h, g);
          sc.overrideMaterial = ovB; R.setRenderTarget(rt); R.clear(); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, w, h, d);
          out = seeThrough(g, d, w, h);
          sc.overrideMaterial = null; R.setRenderTarget(null); }
      } finally { sc.overrideMaterial = null; sc.background = bg; sc.fog = fog; tag(c, false); R.setRenderTarget(null); }
      return out; },
    // world joints (from the parts)
    joint(id, nm, end) { const r = C(id).rag, p = r.parts[nm], d = p.def, b = p.body; return d[end].clone().sub(d.center).applyQuaternion(new T.Quaternion(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w)).add(new T.Vector3(b.position.x, b.position.y, b.position.z)).toArray(); },
    // park everyone else far off, take the person off the AI
    // poke: hidden leg-tube points (under the skirt standing) that the skirt no longer covers (the skirt crosses the line
    // from that ring's middle out to the point before reaching it)
    poke(id) { const T = XM.THREE, c = C(id), r = c.rag; if (!r.cloth || !r.clothObj) return null; const L = r.cloth.legs, lg = r.clothObj.legs, sk = r.clothObj.skirt; XM.scene.updateMatrixWorld(true);
      const sg = sk.geometry, ns = sg.attributes.position.count, sp = new Float32Array(ns * 3), v = new T.Vector3();
      for (let i = 0; i < ns; i++) { sk.getVertexPosition(i, v); sp[i * 3] = v.x; sp[i * 3 + 1] = v.y; sp[i * 3 + 2] = v.z; }
      const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.BufferAttribute(sp, 3)); g2.setIndex(sg.index); const mm = new T.Mesh(g2, new T.MeshBasicMaterial({ side: 2 }));
      const nl = L.p.length / 3, lp = new Float32Array(nl * 3); for (let i = 0; i < nl; i++) { lg.getVertexPosition(i, v); lp[i * 3] = v.x; lp[i * 3 + 1] = v.y; lp[i * 3 + 2] = v.z; }
      const NA1 = L.NA + 1, rc = new T.Raycaster(), hits = []; let n = 0, bad = 0, bs = [0, 0];
      for (let s = 0; s < 2; s++) for (let j = 0; j < L.NL; j++) { const b0 = (s * L.NL + j) * NA1; let cx = 0, cy = 0, cz = 0; for (let q = 0; q < L.NA; q++) { cx += lp[(b0 + q) * 3]; cy += lp[(b0 + q) * 3 + 1]; cz += lp[(b0 + q) * 3 + 2]; } cx /= L.NA; cy /= L.NA; cz /= L.NA;
        for (let q = 0; q < L.NA; q++) { const m = b0 + q; if (!L.hid[m]) continue; n++; const o = new T.Vector3(cx, cy, cz), d = new T.Vector3(lp[m * 3] - cx, lp[m * 3 + 1] - cy, lp[m * 3 + 2] - cz), len = d.length(); d.normalize(); rc.set(o, d); rc.far = 0.5;
          const h = rc.intersectObject(mm, false); if (h.length && h[0].distance < len - 0.002) { bad++; bs[s]++; hits.push(s * 100 + j); } } }
      const hj = {}; for (const h of hits) hj[h] = (hj[h] || 0) + 1; return { n, bad, L: bs[0], R: bs[1], hj }; },
    solo(id, x, z, yaw) { const p = XM.room.gardenStart; for (const c of XM.cast) { c.active = false; c.life = { k: 'none', until: 1e9 }; c.habitT = 1e9; if (c.habit && XM.game.life) XM.game.life.habits.stop(c); }
      for (const c of XM.cast) if (c.id !== id && !c.__parked) { if (c.seated && c.unseat) c.unseat(); c.rag.placeAt(p.x + 40 + 3 * XM.cast.indexOf(c), p.z + 40, 0); c.__parked = true; }
      const c = C(id); c.__parked = false; if (c.seated && c.unseat) c.unseat(); if (c.rag.mode !== 'anim') c.rag.setMode('anim', 0); c.state = 'idle'; c.glide = null; c.path = null; c.rag.placeAt(x, z, yaw); c.faceYaw = yaw; this.hold(id); return c; },
  };
})();
// (tests step the game without drawing it: every rig counts as on screen, so the cloth runs as it would in play)
for (const c of XM.cast || []) if (c.rag.rig && !c.rag.rig.__seenAll) { Object.defineProperty(c.rag.rig, 'drawnAt', { get: () => performance.now(), set() {}, configurable: true }); c.rag.rig.__seenAll = true; }
