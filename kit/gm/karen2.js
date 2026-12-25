await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const id = process.env.ID || 'karen';
await ev((id) => { const p = XM.room.gardenStart, c = XM.cast.find(x => x.id === id); for (const o of XM.cast) if (o !== c) o.rag.placeAt(p.x + 30, p.z + 20, 0); c.rag.placeAt(p.x + 2, p.z + 3, Math.PI); for (let i = 0; i < 60; i++) XM.sim(1 / 30); c.state = 'idle'; c.goTo(p.x + 2, p.z - 6, 0.9); for (let i = 0; i < 26; i++) XM.sim(1 / 30); }, id);
for (const ds of [0, 1]) { await ev(([id, ds]) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), ms = []; c.rag.group.traverse(o => { if (o.isMesh) ms.push(o); }); for (const m of ms) for (const mt of [].concat(m.material)) { mt.side = ds ? T.DoubleSide : T.FrontSide; mt.needsUpdate = true; }
  const h = c.rag.root, cm = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(25, 1, 0.01, 60)); cm.position.set(h.x + 1.0, 0.2, h.z + 0.5); cm.lookAt(h.x, 0.1, h.z); cm.aspect = innerWidth / innerHeight; cm.updateProjectionMatrix(); XM.renderer.render(XM.scene, cm);
  window.__meshes = ms.map(m => m.name + ':' + m.geometry.attributes.position.count + ':' + [].concat(m.material).map(x => x.side + '/' + x.transparent + '/' + x.alphaTest).join('|')).join(' '); }, [id, ds]); await shot('k_' + id + ds); }
console.log('MESHES', await ev(() => window.__meshes));
