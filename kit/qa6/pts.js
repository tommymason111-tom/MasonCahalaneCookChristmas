const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa6/';
for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev(() => (XM.cast || []).some(c => c.id === 'sophie' && c.rag.modelLoaded) && XM.allIn); if (ok) break; }
await ev(fs.readFileSync(Q + 'lib.js', 'utf8'));
await ev(() => { const T = XM.THREE, r = QA.C('sophie').rag, g = r.mesh.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = r.rig.spec.names, n = P.count;
  const sc = new T.Scene(); sc.background = new T.Color(1, 1, 1); const pos = [], col = [];
  for (let i = 0; i < n; i++) { const y = P.getY(i); if (y > 0.85) continue; let ch = 0, lg = 0; for (let j = 0; j < 4; j++) { const nm = N[SI.getComponent(i, j)] || '', w = SW.getComponent(i, j); if (/^skirt/.test(nm)) ch += w; else if (/^(uLeg|lLeg|thigh|shin|knee|patella|ankleRoll|hip[LR])/.test(nm)) lg += w; }
    pos.push(P.getX(i), y, P.getZ(i)); col.push(...(ch > 0.95 ? [0.9, 0.1, 0.1] : lg > 0.95 ? [0.1, 0.7, 0.1] : [0.3, 0.3, 0.9])); }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); pg.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  sc.add(new T.Points(pg, new T.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true })));
  const lp = []; for (const nm of ['uLegL', 'lLegL', 'uLegR', 'lLegR']) { const d = r.defs.find(q => q.name === nm); lp.push(...d.a.toArray(), ...d.b.toArray()); }
  const lg2 = new T.BufferGeometry(); lg2.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); sc.add(new T.LineSegments(lg2, new T.LineBasicMaterial({ color: 0, depthTest: false })));
  if (r.underlay) { const U = r.underlay, ug = new T.BufferGeometry(); ug.setAttribute('position', new T.BufferAttribute(U.p, 3)); sc.add(new T.Points(ug, new T.PointsMaterial({ size: 3, sizeAttenuation: false, color: 0xff9900 }))); }
  window.__ps = sc; });
for (const [nm, d] of [['front', [0, 0.45, 2.2]], ['side', [2.2, 0.45, 0]], ['back', [0, 0.45, -2.2]], ['top', [0.01, 3, 0.4]]]) {
  await ev((d) => { const c = new XM.THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.01, 20); c.position.set(...d); c.lookAt(0, 0.45, 0); XM.renderer.setRenderTarget(null); XM.renderer.render(window.__ps, c); }, d); await shot(Q + 'pts_' + nm); }
