for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const n = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length); if (n >= 8) break; }
await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const IDS = (process.env.IDS || 'michael').split(','), TAG = process.env.TAG || 'W', FR = +(process.env.FR || 8), CU = process.env.CU || '';
for (const id of IDS) {
  await ev((id) => { const p = XM.room.gardenStart; for (const c of XM.cast) if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0);
    const c = XM.cast.find(x => x.id === id); if (c.seated && c.unseat) c.unseat(); c.rag.placeAt(p.x + 2, p.z + 3, Math.PI); c.faceYaw = Math.PI; for (let i = 0; i < 60; i++) XM.sim(1 / 30); c.state = 'idle'; c.goTo(p.x + 2, p.z - 8, 0.9); for (let i = 0; i < 24; i++) XM.sim(1 / 30); }, id);
  for (let k = 0; k < FR; k++) {
    await ev((id) => { for (let i = 0; i < 3; i++) XM.sim(1 / 30); }, id);
    for (const [vn, off] of [['back', [0, 0.0, 1]], ['side', [1, 0, 0]], ['front', [0, 0, -1]]]) {
      await ev(([id, off, cu]) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), h = c.rag.root, H = c.rag.height, cm = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(30, 1, 0.01, 60));
        const ty = cu === 'legs' ? 0.3 * H : 0.52 * H, d = cu === 'legs' ? 1.6 : 3.6;
        const yaw = c.rag.yaw, f = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), s = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
        const e = new T.Vector3(h.x, ty + 0.05, h.z).addScaledVector(s, off[0] * d).addScaledVector(f, -off[2] * d * -1);
        if (off[2] > 0) e.copy(new T.Vector3(h.x, ty + 0.15, h.z)).addScaledVector(f, -d); if (off[2] < 0) e.copy(new T.Vector3(h.x, ty + 0.05, h.z)).addScaledVector(f, d);
        cm.position.copy(e); cm.lookAt(h.x, ty, h.z); cm.aspect = innerWidth / innerHeight; cm.updateProjectionMatrix(); XM.renderer.render(XM.scene, cm); }, [id, off, CU]);
      await shot(`${TAG}_${id}_${vn}${k}`);
      if (vn === "side") console.log("STR", id, k, await ev((id) => { const T = XM.THREE, r = XM.cast.find(x => x.id === id).rag, m = r.mesh, g = m.geometry, pos = g.attributes.position, idx = g.index.array, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, N = r.rig.names, hipY = r.parts.uLegL.def.a.y;
        const sk = new Uint8Array(pos.count); for (let v = 0; v < pos.count; v++) { if (pos.getY(v) > hipY) continue; for (let j = 0; j < 4; j++) if (sw.getComponent(v, j) > 0.05 && /^skirt/.test(N[si.getComponent(v, j)] || '')) sk[v] = 1; }
        const hist = {}; const P = []; const cur = (i) => P[i] || (P[i] = m.getVertexPosition(i, new T.Vector3())); const L = [];
        for (let f = 0; f < idx.length; f += 3) for (let e = 0; e < 3; e++) { const p = idx[f + e], q = idx[f + (e + 1) % 3]; if (p > q || !sk[p] || !sk[q]) continue;
          const r0 = Math.hypot(pos.getX(p) - pos.getX(q), pos.getY(p) - pos.getY(q), pos.getZ(p) - pos.getZ(q)); if (r0 < 0.003) continue; const kk = cur(p).distanceTo(cur(q)) / r0; L.push(kk); if (kk > 1.3) { const ch = (v) => { for (let j = 0; j < 4; j++) if (sw.getComponent(v, j) > 0.05 && /^skirt\d/.test(N[si.getComponent(v, j)] || '')) return 1; return 0; }; const H = r.rig.spec.hem, y = (pos.getY(p) + pos.getY(q)) / 2, lv = H ? (y >= H.ys[0] ? 'top' : 'L' + Math.min(H.J - 1, Math.floor((H.ys[0] - y) / (H.ys[0] - H.ys[1])))) : (Math.round(y * 10) / 10); const key = (ch(p) + ch(q)) + ':' + lv + (Math.abs(pos.getX(p)) < 0.06 ? 'mid' : ''); hist[key] = (hist[key] || 0) + 1; } }
        L.sort((a, b) => a - b); return JSON.stringify(hist) + ' ' + L[Math.floor(L.length * 0.98)].toFixed(2) + ' ' + (100 * L.filter(x => x > 1.3).length / L.length).toFixed(2); }, id));
      if (vn === "front") console.log("HEM", id, k, await ev((id) => { const r = XM.cast.find(x => x.id === id).rag, C = r.rig && r.rig.cloth; if (!C) return r.hemRing ? "ring,no sim" : "none"; let m = 0; for (let i = 0; i < C.x.length; i++) m = Math.max(m, Math.abs(C.x[i] - C.t[i])); return "maxdev " + m.toFixed(3) + " live " + C.live + " bones " + r.bones.length; }, id));
    }
  }
}
