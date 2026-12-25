await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const id = process.env.ID || 'lisa', SIDE = +(process.env.SIDE || -1);
await ev((id) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), m = c.rag.mesh, g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = si.count, col = new Float32Array(n * 3), cc = new T.Color(), names = c.rag.defs.map(d => d.name).concat((c.rag.extraBones || []).map(e => e.kind + ':' + e.name));
  const colOf = (b) => { const nm = names[b] || ''; return nm === 'foot:lLegL' ? 0xff0000 : nm === 'foot:lLegR' ? 0x0000ff : nm === 'lLegL' ? 0xff9999 : nm === 'lLegR' ? 0x9999ff : nm === 'uLegL' ? 0x00c000 : nm === 'uLegR' ? 0xc0ff00 : nm === 'pelvis' ? 0xffff00 : nm.startsWith('dress') ? 0xff8000 : 0x808080; };
  for (let i = 0; i < n; i++) { let r = 0, gg = 0, b = 0; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (!w) continue; cc.setHex(colOf(si.getComponent(i, j))); r += cc.r * w; gg += cc.g * w; b += cc.b * w; } col[i * 3] = r; col[i * 3 + 1] = gg; col[i * 3 + 2] = b; }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); c.rag.__mats = [m.material, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })];
  const p = XM.room.gardenStart; for (const o of XM.cast) if (o.id !== id) o.rag.placeAt(p.x + 30, p.z + 20, 0);
  if (c.seated && c.unseat) c.unseat(); c.rag.placeAt(p.x + 2, p.z + 3, Math.PI); c.faceYaw = Math.PI; for (let i = 0; i < 60; i++) XM.sim(1 / 30); c.state = 'idle'; c.goTo(p.x + 2, p.z - 6, 0.9); for (let i = 0; i < 14; i++) XM.sim(1 / 30); }, id);
for (let k = 0; k < 4; k++) { await ev((id) => { for (let i = 0; i < 5; i++) XM.sim(1 / 30); }, id);
  for (const mi of [0, 1]) { await ev(([id, mi, SIDE]) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), h = c.rag.root, cm = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(30, 1, 0.01, 60)); c.rag.mesh.material = c.rag.__mats[mi];
    cm.position.set(h.x + SIDE * 0.75, 0.25, h.z + 0.35); cm.lookAt(h.x, 0.08, h.z); cm.aspect = innerWidth / innerHeight; cm.updateProjectionMatrix(); XM.renderer.render(XM.scene, cm); }, [id, mi, SIDE]); await shot('fw_' + id + '_' + (k * 2 + mi)); } }
await ev((id) => { const c = XM.cast.find(x => x.id === id); c.rag.mesh.material = c.rag.__mats[0]; }, id);
