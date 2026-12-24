// PICKS env: JSON [[name, cam[3], look[3], fov, [[u,v],...]]] (u,v in 0..1 from top-left)
const PK = JSON.parse(process.env.PICKS); await sim(1);
for (const [n, c, l, fov, uvs] of PK) { await snap('pk', n, c, l, { fov });
  const r = await ev(([uvs]) => { const T = XM.THREE, rc = new T.Raycaster(); rc.camera = __qa.cam; const out = [];
    for (const [u, v] of uvs) { rc.setFromCamera(new T.Vector2(u * 2 - 1, -(v * 2 - 1)), __qa.cam); const h = rc.intersectObjects(XM.scene.children, true).filter(i => i.object.visible).slice(0, 3);
      out.push([u, v, h.map(i => { let o = i.object, path = []; while (o && path.length < 4) { path.push(o.name || o.type); o = o.parent; } const m = Array.isArray(i.object.material) ? i.object.material[0] : i.object.material; return [+i.distance.toFixed(2), path.join('<'), i.object.userData.auditSite || (window.__siteOf ? window.__siteOf(i.object, i.face) : ''), m && m.color ? m.color.getHexString() : '', i.point.toArray().map(v => +v.toFixed(2)), i.face && i.object.geometry.attributes.color ? 'vc' + [0,1,2].map(k => Math.round(i.object.geometry.attributes.color.getComponent(i.face.a, k) * 255)).join(',') : ''].join(' | '); })]); }
    return out; }, [uvs]);
  console.log('PICK', n, JSON.stringify(r, null, 0)); }
