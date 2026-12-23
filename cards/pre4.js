const D = XM.driving; if (D) for (const c of D.cars) if (/eco|karen/i.test(c.id)) { c.x = c.home.x + (XM.room.park ? 40 : 0); if (!XM.room.park) c.group.visible = false; else c.set(); }
if (!F.go) { const V = XM.THREE.Vector3; F.line = (a, b, L) => { const y = Math.atan2(b[0] - a[0], b[2] - a[2]), s = Math.sin(y), c = Math.cos(y); for (const [id, d, r, turn = 0] of L) F.put(id, a[0] + s * d - c * r, a[2] + c * d + s * r, y + Math.PI + turn); }; F.go = 1; }
const by = (id) => XM.cast.find(c => c.id === id), away = (ids) => { for (const c of XM.cast) { const on = ids.includes(c.id); c.rag.group.visible = on; if (c.rag.mesh) c.rag.mesh.visible = on; if (c.stick) { const g = c.stick.obj || c.stick.mesh || c.stick.root; if (g && !on) g.visible = false; } } }, eyes = (p) => { for (const c of XM.cast) { c.lookAt = new XM.THREE.Vector3(...p); c.lookUntil = 1e9; c.lookPri = 9; } };

const L = XM.room.zones.lawn; if (!F.said) { F.said = 1; window.__say = JSON.stringify({ lawn: L, deck: XM.room.zones.deck, sheds: XM.room.zones.sheds, joanY: by('joan').rag.root.y }); }
if (/^roam/.test(name)) { const A = [[8.8, 1.6, -3.6], [4.5, 1.2, 0.6]]; F.line(A[0], A[1], [['joan', 2.35, 0.0], ['lisa', 2.55, -0.72, 0.1], ['karen', 2.6, 0.74, -0.1], ['charli', 3.0, -1.42, 0.15], ['sophie', 3.05, 1.42, -0.15], ['paul', 3.3, 0.42], ['michael', 3.25, -0.36], ['jimmy', 3.9, 0.05]]);
  F.sim(60); }
