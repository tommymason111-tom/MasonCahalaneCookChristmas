await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const IDS = (process.env.IDS || 'joan,lisa,sophie,karen,charli,paul,michael,jimmy,tommy').split(',');
const SHOTS = +(process.env.SHOTS || 4);
// stretch: each triangle near the feet, skinned edge length over its rest length
await ev(() => { window.__stretch = (c) => { const T = XM.THREE, r = c.rag, m = r.mesh; m.updateMatrixWorld(true); r.group.updateMatrixWorld(true);
  const g = m.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, idx = g.index.array, names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name));
  if (!r.__fe) { const foot = new Set(); names.forEach((nm, b) => { if (/foot:|lLeg/.test(nm)) foot.add(b); }); const sel = new Uint8Array(pos.count);
    for (let i = 0; i < pos.count; i++) for (let j = 0; j < 4; j++) if (sw.getComponent(i, j) > 0.02 && foot.has(si.getComponent(i, j))) sel[i] = 1;
    const tris = []; for (let f = 0; f < idx.length; f += 3) if (sel[idx[f]] || sel[idx[f + 1]] || sel[idx[f + 2]]) tris.push(f); r.__fe = { tris, sel }; }
  const cache = new Map(), P = (i) => { let v = cache.get(i); if (!v) { v = new T.Vector3(); m.getVertexPosition(i, v); cache.set(i, v); } return v; }, R = new T.Vector3(), R2 = new T.Vector3();
  let worst = 0, wy = 0, bad = 0, wi = -1;
  for (const f of r.__fe.tris) for (let e = 0; e < 3; e++) { const a = idx[f + e], b = idx[f + (e + 1) % 3]; R.fromBufferAttribute(pos, a); R2.fromBufferAttribute(pos, b); const L0 = R.distanceTo(R2); if (L0 < 0.002) continue;
    const L = P(a).distanceTo(P(b)), k = L / L0; if (k > 1.6) bad++; if (k > worst) { worst = k; wy = R.y; wi = a; } }
  let bones = ''; if (wi >= 0) { for (let j = 0; j < 4; j++) { const w = sw.getComponent(wi, j); if (w > 0.01) bones += names[si.getComponent(wi, j)] + ':' + w.toFixed(2) + ' '; } }
  return { worst: +worst.toFixed(2), bad, y: +wy.toFixed(3), bones }; }; });
const CAMOFF = (process.env.CAM || '-1.3,0.35').split(',').map(Number); await ev((c) => { window.__camOff = c; }, CAMOFF);
for (const id of IDS) {
await ev((id) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), m = c.rag.mesh, g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = si.count, col = new Float32Array(n * 3), cc = new T.Color(), names = c.rag.defs.map(d => d.name).concat((c.rag.extraBones || []).map(e => e.kind + ':' + e.name));
    const colOf = (b) => { const nm = names[b] || ''; return nm === 'foot:lLegL' ? 0xff0000 : nm === 'foot:lLegR' ? 0x0000ff : nm === 'lLegL' ? 0xff9999 : nm === 'lLegR' ? 0x9999ff : nm === 'uLegL' ? 0x00c000 : nm === 'uLegR' ? 0xc0ff00 : nm === 'pelvis' ? 0xffff00 : nm === 'spine' || nm === 'chest' ? 0x00ffff : nm.startsWith('dress') ? 0xff8000 : 0xff00ff; };
    for (let i = 0; i < n; i++) { let r = 0, gg = 0, b = 0; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (!w) continue; cc.setHex(colOf(si.getComponent(i, j))); r += cc.r * w; gg += cc.g * w; b += cc.b * w; } col[i * 3] = r; col[i * 3 + 1] = gg; col[i * 3 + 2] = b; }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); c.rag.__oldMat = m.material; m.material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });  }, id);
  await ev((id) => { const p = XM.room.gardenStart; for (const c of XM.cast) if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0);
    const c = XM.cast.find(x => x.id === id); if (c.seated && c.unseat) c.unseat(); c.rag.placeAt(p.x + 2, p.z + 3, Math.PI); c.faceYaw = Math.PI; for (let i = 0; i < 60; i++) XM.sim(1 / 30); c.state = 'idle'; c.goTo(p.x + 2, p.z - 6, 0.9); for (let i = 0; i < 20; i++) XM.sim(1 / 30); }, id);
  let W = 0, B = 0, info = '';
  for (let k = 0; k < 40; k++) { const s = await ev((id) => { XM.sim(1 / 30); return window.__stretch(XM.cast.find(x => x.id === id)); }, id); B += s.bad; if (s.worst > W) { W = s.worst; info = 'y ' + s.y + ' ' + s.bones; }
    if (k % Math.floor(40 / SHOTS) === 0 && k / Math.floor(40 / SHOTS) < SHOTS) await ev((id) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), h = c.rag.root, cm = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(30, 1, 0.01, 60));
      const ft = c.rag.parts.lLegL.body.position; const CO = window.__camOff || [-1.3, 0.35]; cm.position.set(h.x + CO[0], 0.28, h.z + CO[1]); cm.lookAt(h.x, 0.12, h.z); cm.aspect = innerWidth / innerHeight; cm.updateProjectionMatrix(); XM.renderer.render(XM.scene, cm); }, id).then(() => shot('fw_' + id + '_' + k)); }
  console.log('FEET', id, 'worst stretch', W, 'edges>1.6x per frame', (B / 40).toFixed(1), '|', info);
}
