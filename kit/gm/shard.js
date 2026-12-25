await sim(0.5);
console.log(await ev(() => { const T = XM.THREE, out = [];
  for (const id of ['paul', 'joan', 'lisa', 'sophie', 'michael']) { const c = XM.cast.find(x => x.id === id), r = c.rag, m = r.mesh, g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, P = g.attributes.position, B = r.defs.length, E = r.extraBones;
    for (const n of ['lArmR']) { const ax = r.handAxes[n];
      const code = (b) => { const e = E[b - B]; if (!e || e.name !== n) return -1; return e.kind === 'hand' ? 0 : e.kind === 'fingers' ? 1 + (e.seg || 0) : e.kind === 'middle' ? 4 + (e.seg || 0) : -1; };
      const km = [0, 1, 2, 3, 4, 5, 6].map(() => new T.Matrix4()), q = new T.Quaternion(), M = new T.Matrix4(), t1 = new T.Matrix4(), t2 = new T.Matrix4();
      const pv = (out, p, a) => out.makeTranslation(p.x, p.y, p.z).multiply(t1.makeRotationFromQuaternion(q.setFromAxisAngle(ax.width, a))).multiply(t2.makeTranslation(-p.x, -p.y, -p.z));
      const cu = 0.97; for (let k = 1; k <= 6; k++) { const sg = (k - 1) % 3, a = cu * 1.55 * ax.curlSign; pv(km[k], ax.knuckle, a * 0.55); if (sg >= 1) km[k].multiply(pv(M, ax.joint2, a * 0.7)); if (sg >= 2) km[k].multiply(pv(M, ax.joint3, a * 0.5)); }
      const sk = (i) => { const v = new T.Vector3().fromBufferAttribute(P, i), o = v.clone(); for (const [b, w] of [[si.getX(i), sw.getX(i)], [si.getY(i), sw.getY(i)]]) { const k = code(b); if (k > 0) o.add(v.clone().applyMatrix4(km[k]).sub(v).multiplyScalar(w)); } return o; };
      const idx = g.index.array, cls = {}; let bad = 0;
      for (let f = 0; f < idx.length; f += 3) { const vs = [idx[f], idx[f + 1], idx[f + 2]]; const cs = vs.map(i => code(si.getX(i))); if (cs.some(k => k < 0) || cs.every(k => k === 0)) continue;
        const b0 = vs.map(i => new T.Vector3().fromBufferAttribute(P, i)), b1 = vs.map(sk); let st = 0;
        for (let e = 0; e < 3; e++) { const L0 = b0[e].distanceTo(b0[(e + 1) % 3]), L1 = b1[e].distanceTo(b1[(e + 1) % 3]); st = Math.max(st, L1 / Math.max(L0, 1e-5)); }
        if (st > 2.2) { bad++; const key = cs.slice().sort().join(''); cls[key] = (cls[key] || 0) + 1; } }
      out.push(id + ' stretched ' + bad + ' ' + JSON.stringify(cls)); } }
  return out.join('\n'); }));
