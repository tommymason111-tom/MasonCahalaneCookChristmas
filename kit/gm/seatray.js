await sim(0.5);
console.log(await ev(() => { const T = XM.THREE, rc = new T.Raycaster(), skip = new Set(); XM.cast.forEach(c => c.rag.group.traverse(o => skip.add(o))); const meshes = []; XM.scene.traverse(o => { if (o.isMesh && !skip.has(o) && o.visible) meshes.push(o); });
  const fa = XM.room.floorAt || (() => 0);
  return XM.game.life.seats.map((s, i) => { rc.set(new T.Vector3(s.x, fa(s.x, s.z) + 1.5, s.z), new T.Vector3(0, -1, 0)); rc.far = 1.5; const h = rc.intersectObjects(meshes, false)[0]; const top = h ? h.point.y - fa(s.x, s.z) : null; return i + ':h' + s.h.toFixed(2) + '/mesh' + (top == null ? '-' : top.toFixed(2)); }).join(' '); }));
