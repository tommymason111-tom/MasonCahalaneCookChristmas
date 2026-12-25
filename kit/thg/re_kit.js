// the pretend headset for the reaching tests: FR(n) steps n pictures of a 72nd; HEAD(dx,dz,dy) leans the real head by so much in the world's x and z; STICK; TO(x,z,yaw); HN hands
const O = require('../whl/open.js');
module.exports.open = async (o, place = 'sandybay') => { const { log } = o, pg = await O.open(o, place); pg.on('console', m => { if (/warn|error/.test(m.type())) log('console', m.text().slice(0, 260)); });
  await pg.evaluate(async () => { const T = XM.THREE, P = XM.player, V = T.Vector3, Q = T.Quaternion; window.__draw && (__draw.on = false); K.hands(); let n = 0, wake = null; XM.renderer.setAnimationLoop(() => { if (wake) { XM.sim(1 / 72); XM.renderer.xr.updateCamera(XM.camera); window.EACH && EACH(); if (--n <= 0) { const w = wake; wake = null; w(); } } });
    const fr = window.FR = (k = 1) => new Promise(r => { n = k; wake = r; }), rigq = () => { P.rig.updateMatrixWorld(true); return P.rig.getWorldQuaternion(new Q()); }; window.SPEC = await import('./js/levels/clubspec.js'); window.Wt = (ms) => new Promise(r => setTimeout(r, ms));
    window.EYE = () => { P.rig.updateMatrixWorld(true); return XM.camera.getWorldPosition(new V()); };
    window.YAW = () => Math.atan2(-P.fwd.x, -P.fwd.z);
    window.TO = async (x, z, yaw) => { const r = P.rig; for (let i = 0; i < 3; i++) { if (yaw != null) { r.rotation.y += yaw - YAW(); r.updateMatrixWorld(true); await fr(1); } const e = EYE(); r.position.x += x - e.x; r.position.z += z - e.z; await fr(2); } };
    window.TOC = (lx, lz, look) => { const [x, z] = SPEC.clubWorld(lx, lz); let y = null; if (look) { const [a, b] = SPEC.clubWorld(look[0], look[1]); y = Math.atan2(-(a - x), -(b - z)); } return TO(x, z, y); };
    window.STICK = (side, x, y) => xrd.controllers[side].updateAxes('thumbstick', x, y);
    window.FACE = async (x, z) => { const e = EYE(); P.rig.rotation.y += Math.atan2(-(x - e.x), -(z - e.z)) - YAW(); P.rig.updateMatrixWorld(true); const f = EYE(); P.rig.position.x += e.x - f.x; P.rig.position.z += e.z - f.z; await fr(1); };
    // the real head goes by (dx, dy, dz) metres of the real room, given in the world's own directions, over so many pictures; the hands come along with it
    window.HEAD = async (dx, dy, dz, frames = 30, each) => { const q = rigq().invert(), v = new V(dx, dy, dz).applyQuaternion(q), a = { ...['x', 'y', 'z'].reduce((o, k) => (o[k] = xrd.position[k], o), {}) }, C = ['left', 'right'].map(s => { const c = xrd.controllers[s].position; return [s, c.x, c.y, c.z]; });
      for (let i = 1; i <= frames; i++) { const u = i / frames, k = u * u * (3 - 2 * u); xrd.position.set(a.x + v.x * k, a.y + v.y * k, a.z + v.z * k); for (const [s, x, y, z] of C) xrd.controllers[s].position.set(x + v.x * k, y + v.y * k, z + v.z * k); await fr(1); each && each(i); } };
    window.WALK = async (secs, x = 0, y = -1, each) => { STICK('left', x, y); const k = Math.round(secs * 72); for (let i = 0; i < k; i++) { await fr(1); each && each(i); } STICK('left', 0, 0); await fr(2); };
    window.SPIN = async (deg) => { };
    await fr(10); window.STAND = { x: xrd.position.x, y: xrd.position.y, z: xrd.position.z }; window.UP = async (h) => { xrd.position.set(STAND.x, h == null ? STAND.y : h, STAND.z); for (const s of ['left', 'right']) xrd.controllers[s].position.set(STAND.x + (s === 'left' ? -0.2 : 0.2), (h || STAND.y) - 0.5, STAND.z - 0.3); await fr(4); };
    window.CLUB = async () => { await TOC(9, 0, [5, 0]); const R = XM.room; for (let i = 0; i < 2500 && !(R.park.club && R.park.club.near); i++) { await fr(2); await Wt(15); } for (let i = 0; i < 2500 && XM.bar && XM.bar.state !== 'here' && XM.bar.state !== 'broken'; i++) { await fr(1); await Wt(4); } return XM.bar && XM.bar.state; };
  });
  return pg; };
