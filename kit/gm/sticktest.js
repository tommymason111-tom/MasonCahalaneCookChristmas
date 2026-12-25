// Michael's stick: in his hand, or resting on the floor (leant on something / lying flat), never floating
await sim(1);
const res = await ev(() => { const T = XM.THREE, m = XM.cast.find(c => c.id === 'michael'), st = m.stick, L = XM.game.life, p = XM.room.gardenStart, out = [], fl = (x, z) => 0;
  for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; }
  const tip = new T.Vector3(), hand = new T.Vector3();
  const check = (label, n = 30) => { let worst = { lift: 0, hand: 0 }; for (let i = 0; i < n; i++) { XM.sim(1 / 30);
      st.mesh.updateMatrixWorld(true); const u = st.mesh.userData.tip; u.getWorldPosition(tip); const crook = st.mesh.position; m.rag.grip('lArmR', hand);
      const floor = XM.room.floorAt ? XM.room.floorAt(tip.x, tip.z) : 0, lift = tip.y - 0.02 - floor, hd = crook.distanceTo(hand), lowest = Math.min(tip.y, crook.y) - floor;
      const held = st.mode === 'hand' || st.mode === 'pickup'; const bad = held ? (hd > 0.12 && st.mode === 'hand') : (lowest > 0.05 && st.mode !== 'fall' && st.mode !== 'teddy');
      if (bad) worst.bad = (worst.bad || 0) + 1; worst.lift = Math.max(worst.lift, lowest); if (st.mode === 'hand') worst.hand = Math.max(worst.hand, hd); }
    out.push(label.padEnd(18) + ' mode ' + st.mode.padEnd(8) + ' lowest above floor ' + worst.lift.toFixed(3) + ' crook-hand ' + worst.hand.toFixed(3) + (worst.bad ? '  FAIL x' + worst.bad : '  ok')); };
  m.rag.placeAt(p.x + 2, p.z, 0); m.faceYaw = 0; check('standing');
  m.goTo(p.x + 2, p.z - 3, 0.9); check('walking', 45);
  m.stick.park(); m.goTo(p.x + 3, p.z - 3, 0.9); check('parked, walks off', 60);
  m.rag.placeAt(st.parkedAt.x, st.parkedAt.z + 0.3, 0); st.collect(); check('picking up', 50);
  m.rag.placeAt(p.x + 8, p.z + 3, 0); check('teleported', 20);
  m.knockOut('hit'); for (const q of m.rag.list) q.body.velocity.set(1, 3, 0); check('knocked over', 90);
  check('getting up', 120);
  const s = L.seats[0]; s.who = null; m.life = { k: 'none' }; m.rag.placeAt(s.x + Math.sin(s.yaw) * 0.8, s.z + Math.cos(s.yaw) * 0.8, s.yaw); m.active = true; L.goSit(m);
  for (let i = 0; i < 200 && !m.seated; i++) { L.tick(m, 1 / 30); XM.sim(1 / 30); } check('sat down', 30);
  m.seated = false; m.life = { k: 'none' }; m.active = false; check('stood up', 80);
  return out.join('\n'); });
console.log(res);
