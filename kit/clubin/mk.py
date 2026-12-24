S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
s=open(S+'/thg/t_dk_barvr.js').read(); a=s.index("  const up = await"); b=s.index("await TO(9, 0, [5, 0]);")
head="""// the clubhouse's pool table in the pretend headset, with the pretend hands: knocking a ball by hand, picking the cue up, playing a shot with it, dropping it, walking off with it
module.exports = async (o) => { const { log, bad } = o, pg = await require('../whl/open.js').open(o, 'sandybay'); pg.on('console', m => { if (/warn|error/.test(m.type())) log('console', m.text().slice(0, 300)); });
"""
tail="""await TO(9.5, 5, [5.45, 10.19]); const t0 = performance.now(); for (let i = 0; i < 1500 && !(R.park.club && R.park.club.near); i++) { await fr(2); await new Promise(r => setTimeout(r, 15)); } const C = R.park.club; if (!C.near) return ['never came']; const out = [], say = (...a) => out.push(a.join(' ')), B = C.pool, PL = SPEC.POOL, h = H.right.h;
    const at = (x, y, z) => { const [a, b] = SPEC.clubWorld(PL.x + x, PL.z + z); return new V(a, y, b); }, dir = (x, y, z) => { const c = Math.cos(SPEC.CLUB.ry), s = Math.sin(SPEC.CLUB.ry); return new V(x * c + z * s, y, -x * s + z * c).normalize(); };
    MS.max = MS.over = 0; await TO(PL.x + 0.1, PL.z - 1.5, [PL.x, PL.z]); REST('right'); REST('left'); await fr(6); say('at the table: balls showing', B.balls.visible, 'd', B.d.toFixed(2));
    // by hand: down behind the white, and through it
    const w = [B.x[15], B.z[15]]; await GO('right', at(w[0], PL.bed + 0.09, w[1] - 0.25), 20); await GO('right', at(w[0], PL.bed + 0.05, w[1] - 0.16), 10); await GO('right', at(w[0], PL.bed + 0.05, w[1] + 0.12), 22); const sp = Math.hypot(B.vx[15], B.vz[15]); REST('right'); await fr(150); say('hand through the white: speed', sp.toFixed(2), 'moved', Math.hypot(B.x[15] - w[0], B.z[15] - w[1]).toFixed(2)); for (let i = 0; i < 40 && !B.still; i++) await fr(20); B.rack(); await fr(3);
    // the cue: reach for it near its fat end, squeeze
    const c = B.cue, g = () => at(c.at.x + c.dir.x * 0.32, c.at.y + c.dir.y * 0.32, c.at.z + c.dir.z * 0.32); await GO('right', g(), 25); say('hand to cue', h.pos.distanceTo(g()).toFixed(3), 'held already', !!h.held, !!h.extra); H.right.btn('xr-standard-squeeze', 1); await fr(4); say('squeezed:', c.mode, 'hand holds', JSON.stringify(h.extra), 'food', !!h.held, 'person', !!h.heldPart);
    const point = (d) => { const f = new V(0, 0, -1).applyQuaternion(h.ctrl.getWorldQuaternion(new Q())), q = new Q().setFromUnitVectors(f, d); return q.multiply(h.quat); };
    const wx = B.x[15], wz = B.z[15], d = dir(0, -0.05, 1); await GO('right', at(wx, PL.bed + 0.09, wz - 1.4), 40, point(d)); await GO('right', at(wx, PL.bed + 0.09, wz - 1.4), 12, point(d)); await fr(10); say('lined up: cue points', c.dir.toArray().map(v => v.toFixed(2)).join(), 'tip to white', (B.z[15] - (c.at.z + c.dir.z * 1.45)).toFixed(3), 'side', (c.at.x + c.dir.x * 1.45 - B.x[15]).toFixed(3), 'up', (c.at.y + c.dir.y * 1.45 - PL.bed).toFixed(3));
    const p0 = h.quat.clone(); await GO('right', at(wx, PL.bed + 0.09, wz - 1.05), 14, p0); say('pushed: white at', Math.hypot(B.vx[15], B.vz[15]).toFixed(2), 'm/s, z', B.z[15].toFixed(2)); await fr(200); say('after it: still', B.still, 'moved balls', [...B.x].filter((v, i) => Math.abs(B.vx[i]) > 0 || i < 15 && B.z[i] > 0.62).length, 'white z', B.z[15].toFixed(2));
    H.right.btn('xr-standard-squeeze', 0); await fr(4); say('let go:', c.mode, !!h.extra); await fr(100); say('back on the rails', c.at.toArray().map(v => v.toFixed(2)).join());
    // picked up again and walked off with: it goes back by itself, and the hand's free
    REST('right'); await fr(20); await GO('right', g(), 20); H.right.btn('xr-standard-squeeze', 1); await fr(4); say('again:', c.mode); await TO(PL.x + 5, PL.z - 7, [5, 0]); await fr(10); say('walked off: cue', c.mode, 'hand', !!h.extra); H.right.btn('xr-standard-squeeze', 0); await fr(5); say('slowest picture', MS.max.toFixed(1), 'over 40 ms', MS.over); return out; });
  log('\\n' + up.join('\\n')); };
"""
open(S+'/thg/t_clubvr.js','w').write(head+s[a:b].replace("window.LOOK = () =>","window.LOOK = () =>")+tail)
