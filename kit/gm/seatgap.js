await sim(1);
console.log(await ev(() => { const T = XM.THREE, L = XM.game.life, out = [], fa = XM.room.floorAt || (() => 0), s = L.seats[0];
  for (const c of XM.cast) { for (const o of XM.cast) { o.active = false; o.unseat && o.unseat(); o.life = { k: 'none' }; if (o !== c) o.rag.placeAt(o.rag.root.x + 40, o.rag.root.z, 0); }
    s.who = null; c.state = 'idle'; c.rag.setMode('anim', 0); c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.7, s.z + Math.cos(s.yaw) * 0.7, s.yaw); c.active = true; L.goSit(c);
    for (let i = 0; i < 400; i++) { L.tick(c, 1 / 30); XM.sim(1 / 30); if (c.seated && !c.glide) break; } c.active = false; for (let i = 0; i < 40; i++) XM.sim(1 / 30);
    XM.scene.updateMatrixWorld(true); const m = c.rag.mesh; m.skeleton.update(); const g = m.geometry, P = g.attributes.position, v = new T.Vector3(); const S = c.life.seat || s, top = fa(S.x, S.z) + S.h;
    let minY = 9; const si = g.attributes.skinIndex, keep = new Set(['pelvis', 'uLegL', 'uLegR'].map(n => c.rag.defs.findIndex(d => d.name === n))); for (let i = 0; i < P.count; i += 2) { if (!keep.has(si.getX(i))) continue; v.fromBufferAttribute(P, i); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); const fw = (v.x - S.x) * Math.sin(S.yaw) + (v.z - S.z) * Math.cos(S.yaw); if (Math.hypot(v.x - S.x, v.z - S.z) < 0.2 && fw < 0.05 && v.y > top - 0.3) minY = Math.min(minY, v.y); }
    out.push(c.id + ' bottom-seat ' + (minY - top).toFixed(3) + ' bob ' + c.rag.bob.toFixed(3) + ' seated ' + c.seated); }
  return out.join('\n'); }));
