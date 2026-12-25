// rd_lib.js: the bad robots, helpers in the page: RD
exports.RD = async () => { const H = XM.game.hero, R = H.raid, V = XM.THREE.Vector3, RD = window.RD = { H, R };
  RD.ready = async () => { for (let i = 0; i < 900 && !(H.on && !H.busy && R.P); i++) { await J.run(0.1); await J.w(40); if (R.broke) break; } return `on ${H.on} powers ${!!R.P} broke ${!!R.broke}`; };
  RD.wear = async (id) => { if (H.on !== id) { H.wear(id); for (let i = 0; i < 400 && (H.busy || H.on !== id); i++) { await J.run(0.1); await J.w(40); } } await J.run(1); return H.on; };
  RD.hurts = 0; const hu = R.hurt.bind(R); R.hurt = (k, p) => { const a = R.hp; hu(k, p); if (R.hp < a) RD.hurts++; };
  RD.home = (dz = 0) => { const L = XM.room.lawn, x = (L.x0 + L.x1) / 2, z = (L.z0 + L.z1) / 2; const B = H.body; J.at(x, z + dz, 0); if (B.own) { B.pos.set(x, B.floor(x, z), z + dz); B.vel.set(0, 0, 0); } return [x, z]; };
  RD.empty = () => { R.none(); if (R.P) R.P.clear(); R.shots.clear(); R.spent = false; R.hp = 1; R.wait = 999; R.fighting = false; R.gap = 0; R.F.log = {}; RD.hurts = 0; };
  RD.put = (kind, d, side = 0, st = 'come') => { const e = H.eye, l = Math.hypot(H.look.x, H.look.z) || 1, fx = H.look.x / l, fz = H.look.z / l, x = e.x + fx * d - fz * side, z = e.z + fz * d + fx * side, f = R.F.spawn(kind, x, z, Math.atan2(e.x - x, e.z - z)); if (!f) return null; if (kind === 'flyer') f.pos.y = e.y + 0.3; const M = new R.Mind(R, f, kind, false); M.set(st); M.long = 99; M.cool = 99; R.L.push(M); R.wait = 999; R.fighting = false; return M; };
  RD.mid = (M) => R.mid(M, new V());
  RD.say = (M) => M ? `${M.kind}:${M.st}${M.f.alive ? '' : ' DONE'} hp ${M.hp.toFixed(1)} off ${Object.entries(M.f.has).filter(q => q[1] === false).map(q => q[0])} d ${Math.hypot(M.f.pos.x - H.eye.x, M.f.pos.z - H.eye.z).toFixed(1)} y ${(M.f.pos.y - H.body.floor(M.f.pos.x, M.f.pos.z)).toFixed(1)}` : 'none';
  RD.log = () => R.F.log ? JSON.stringify(R.F.log) : '';
  RD.press = (id, on) => H.screen[on ? 'press' : 'lift'](...(on ? [id, true, 't'] : ['t'])); RD.look = (M) => J.look(M.isVector3 ? M : RD.mid(M)); };
