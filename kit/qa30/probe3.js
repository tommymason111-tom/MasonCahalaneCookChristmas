console.log('RAY', JSON.stringify(await ev(() => { const T = XM.THREE, rc = new T.Raycaster(); rc.camera = XM.camera; const out = [];
 for (const [n, o, d] of [['dinUp', [-6.4, 1.6, -11.8], [0, 1, 0]], ['dinUp2', [-6.4, 1.6, -11.8], [0.5, 0.6, 0]], ['loungeWinTop', [-2.9, 1.6, -3.5], [0, 0.2, 1]], ['loungeWin', [-2.9, 1.6, -3.5], [0, 0.05, 1]]]) {
  rc.set(new T.Vector3(...o), new T.Vector3(...d).normalize()); rc.far = 30;
  const h = rc.intersectObjects(XM.scene.children, true).slice(0, 5).map(i => { const m = Array.isArray(i.object.material) ? i.object.material[0] : i.object.material; return [i.object.type, i.object.name || '', +i.distance.toFixed(2), i.object.visible, m && m.type, m && m.transparent, m && m.opacity, m && m.side, m && m.visible, i.object.layers.mask, i.object.userData.auditSite || '']; });
  out.push([n, h]); } return out; })));
