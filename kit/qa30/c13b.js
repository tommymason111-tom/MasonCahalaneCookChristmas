await sim(3);
const r = await ev(() => { const T = XM.THREE, buckets = new Map(), v = [new T.Vector3(), new T.Vector3(), new T.Vector3()], e1 = new T.Vector3(), e2 = new T.Vector3(), nn = new T.Vector3(); let mid = 0, ntri = 0;
  const skip = (o) => { let p = o; while (p) { if (p.userData && (p.userData.loose)) return true; p = p.parent; } return false; };
  XM.scene.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.isBatchedMesh || !o.visible) return; const m = o.material; if (Array.isArray(m) || !m || m.transparent || m.isShaderMaterial || m.isSpriteMaterial) return;
    let vis = true, p = o; while (p) { if (!p.visible) vis = false; p = p.parent; } if (!vis) return;
    const g = o.geometry, P = g.attributes.position, C = g.attributes.color, I = g.index; if (!P) return; o.updateMatrixWorld(true); mid++; const id = mid;
    const nT = I ? I.count / 3 : P.count / 3; if (nT > 60000) return;
    for (let t = 0; t < nT; t++) { const ia = I ? [I.getX(t * 3), I.getX(t * 3 + 1), I.getX(t * 3 + 2)] : [t * 3, t * 3 + 1, t * 3 + 2];
      for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(P, ia[j]).applyMatrix4(o.matrixWorld);
      e1.subVectors(v[1], v[0]); e2.subVectors(v[2], v[0]); nn.crossVectors(e1, e2); const ar = nn.length() / 2; if (ar < 2e-4) continue; nn.normalize();
      const ax = Math.abs(nn.x) > 0.999 ? 0 : Math.abs(nn.y) > 0.999 ? 1 : Math.abs(nn.z) > 0.999 ? 2 : -1; if (ax < 0) continue; ntri++;
      const s = Math.sign(nn.getComponent(ax)), d = v[0].getComponent(ax), u = (ax + 1) % 3, w = (ax + 2) % 3;
      const col = C ? (Math.round(C.getX(ia[0]) * 20) + ',' + Math.round(C.getY(ia[0]) * 20) + ',' + Math.round(C.getZ(ia[0]) * 20)) : '';
      const key = ax + (s > 0 ? '+' : '-') + Math.round(d * 1000);
      const tri = { mesh: o, id, col: col + '|' + (m.map ? m.map.uuid.slice(0, 4) : '') + (m.color ? m.color.getHexString() : ''), d, a: [v[0].getComponent(u), v[0].getComponent(w)], b: [v[1].getComponent(u), v[1].getComponent(w)], c: [v[2].getComponent(u), v[2].getComponent(w)], name: o.name || (o.userData.auditSite || ''), ax };
      tri.min = [Math.min(tri.a[0], tri.b[0], tri.c[0]), Math.min(tri.a[1], tri.b[1], tri.c[1])]; tri.max = [Math.max(tri.a[0], tri.b[0], tri.c[0]), Math.max(tri.a[1], tri.b[1], tri.c[1])];
      (buckets.get(key) || buckets.set(key, []).get(key)).push(tri); } });
  const inTri = (p, t) => { const s = (a, b, c) => (a[0] - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (a[1] - c[1]); const d1 = s(p, t.a, t.b), d2 = s(p, t.b, t.c), d3 = s(p, t.c, t.a); return !((d1 < -1e-7 || d2 < -1e-7 || d3 < -1e-7) && (d1 > 1e-7 || d2 > 1e-7 || d3 > 1e-7)); };
  const hits = new Map();
  const keys = [...buckets.keys()];
  for (const key of keys) { const ax = key[0], sg = key[1], dk = +key.slice(2); const A = buckets.get(key);
    for (const dd of [0, 1]) { const B = buckets.get(ax + sg + (dk + dd)); if (!B) continue;
      // grid on B
      const G = new Map(), cs = 0.5; for (const t of B) for (let gx = Math.floor(t.min[0] / cs); gx <= Math.floor(t.max[0] / cs); gx++) for (let gy = Math.floor(t.min[1] / cs); gy <= Math.floor(t.max[1] / cs); gy++) { const k2 = gx + ',' + gy; (G.get(k2) || G.set(k2, []).get(k2)).push(t); }
      for (const t of A) { const seen = new Set(); for (let gx = Math.floor(t.min[0] / cs); gx <= Math.floor(t.max[0] / cs); gx++) for (let gy = Math.floor(t.min[1] / cs); gy <= Math.floor(t.max[1] / cs); gy++) for (const q of (G.get(gx + ',' + gy) || [])) {
        if (q === t || seen.has(q) || q.col === t.col || Math.abs(q.d - t.d) > 0.0015) continue; seen.add(q);
        const x0 = Math.max(t.min[0], q.min[0]), x1 = Math.min(t.max[0], q.max[0]), y0 = Math.max(t.min[1], q.min[1]), y1 = Math.min(t.max[1], q.max[1]); if (x1 - x0 < 0.02 || y1 - y0 < 0.02) continue;
        const p = [(x0 + x1) / 2, (y0 + y1) / 2]; if (!inTri(p, t) || !inTri(p, q)) continue;
        const u = (+ax + 1) % 3, w = (+ax + 2) % 3, pos = [0, 0, 0]; pos[+ax] = t.d; pos[u] = p[0]; pos[w] = p[1];
        const hk = [t.name, q.name].sort().join(' / ') + ' ' + pos.map(v => Math.round(v * 2) / 2).join(',');
        const h = hits.get(hk) || { pos: pos.map(v => +v.toFixed(2)), ax: +ax, names: [t.name, q.name], area: 0, dmin: 9, cols: [t.col, q.col], meshes: [t.mesh, q.mesh] }; h.area += (x1 - x0) * (y1 - y0); h.dmin = Math.min(h.dmin, Math.abs(q.d - t.d)); hits.set(hk, h); } } } }
  const L = [...hits.values()].filter(h => h.area > 0.002 && h.dmin < (Math.abs(h.pos[0]) < 10 && h.pos[2] > -19 && h.pos[2] < 1 ? 0.00025 : 0.0008)).sort((a, b) => b.area - a.area);
  const S = XM.room.scale || 1, P = window.__prims || [];
  const desc = (m) => { if (!m) return ''; if (/^tewkes /.test(m.name)) return m.name; const b = new T.Box3().setFromObject(m); return (m.userData.auditSite || m.name || m.geometry.type) + ' [' + b.min.toArray().map(v => v.toFixed(1)) + ' .. ' + b.max.toArray().map(v => v.toFixed(1)) + ']'; };
  const sites = (h) => { const ax = h.ax, p = h.pos.slice(); p[0] /= S; p[2] /= S; const tol = 0.004; const out = new Set();
    for (const q of P) { const onF = Math.abs(q.min[ax] - (ax === 1 ? p[1] : p[ax])) < tol || Math.abs(q.max[ax] - (ax === 1 ? p[1] : p[ax])) < tol; if (!onF) continue; let ins = true; for (let i = 0; i < 3; i++) if (i !== ax && (p[i] < q.min[i] - 0.01 || p[i] > q.max[i] + 0.01)) ins = false; if (ins) out.add(q.site); }
    return [...out].slice(0, 6); };
  return { meshes: mid, ntri, n: L.length, top: L.slice(0, 150).map(h => ({ dd: +h.dmin.toFixed(5), pos: h.pos, ax: h.ax, area: +h.area.toFixed(2), cols: h.cols, m: h.meshes.map(desc), sites: sites(h) })) }; });
console.log('C13 meshes', r.meshes, 'tris', r.ntri, 'pairs', r.n); for (const h of r.top) console.log('C13', JSON.stringify(h));
