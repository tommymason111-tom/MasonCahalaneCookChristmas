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
      if (vn === "front") console.log("POKE", id, k, await ev((id) => { const T = XM.THREE, r = XM.cast.find(x => x.id === id).rag, m = r.mesh, g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, P = g.attributes.position, N = r.rig.names, H = r.rig.spec.hem, C = r.rig.cloth;
        // the cloth's own surface at each angle/height now: nearest skinned chain vertex; a non-chain vertex is "out" if it's further from the pelvis axis than the cloth there
        const pel = r.parts.pelvis.body, pq = new T.Quaternion(pel.quaternion.x, pel.quaternion.y, pel.quaternion.z, pel.quaternion.w), inv = pq.clone().invert(), pp = new T.Vector3(pel.position.x, pel.position.y, pel.position.z), cen = r.parts.pelvis.def.center;
        const loc = (v) => v.clone().sub(pp).applyQuaternion(inv).add(cen); const bins = new Map(), key = (q) => Math.round(Math.atan2(q.x - H.c[0], q.z - H.c[1]) / 0.1) + ',' + Math.round(q.y / 0.03);
        const isC = (i) => { let w = 0; for (let j = 0; j < 4; j++) if (/^skirt/.test(N[si.getComponent(i, j)])) w += sw.getComponent(i, j); return w; }, sp = [];
        for (let i = 0; i < P.count; i++) { if (P.getY(i) > H.ys[0] || P.getY(i) < H.ys[H.J] - 0.02) continue; const q = loc(m.getVertexPosition(i, new T.Vector3()).applyMatrix4(m.matrixWorld)); sp[i] = q; if (isC(i) < 0.9) continue; const rr = Math.hypot(q.x - H.c[0], q.z - H.c[1]), k = key(q); bins.set(k, Math.max(bins.get(k) || 0, rr)); }
        const out = {}; for (let i = 0; i < P.count; i++) { const q = sp[i]; if (!q || isC(i) >= 0.9) continue; const rr = Math.hypot(q.x - H.c[0], q.z - H.c[1]), b = bins.get(key(q)); if (b == null || rr < b + 0.004) continue;
          let bb = 0, bw = -1; for (let j = 0; j < 4; j++) if (sw.getComponent(i, j) > bw) { bw = sw.getComponent(i, j); bb = si.getComponent(i, j); } const nm = N[bb] + (isC(i) > 0 ? '~' : ''); out[nm] = (out[nm] || 0) + 1; }
        return JSON.stringify(out); }, id));
      if (vn === "front") console.log("HEM", id, k, await ev((id) => { const r = XM.cast.find(x => x.id === id).rag, C = r.rig && r.rig.cloth; if (!C) return r.hemRing ? "ring,no sim" : "none"; let m = 0; for (let i = 0; i < C.x.length; i++) m = Math.max(m, Math.abs(C.x[i] - C.t[i])); return "maxdev " + m.toFixed(3) + " live " + C.live + " bones " + r.bones.length; }, id));
    }
  }
}
