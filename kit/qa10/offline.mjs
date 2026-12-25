import * as THREE from 'three';
import fs from 'fs';
const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/';
const { buildCloth } = await import(process.env.SKIRT || '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/wt10/js/skirt.js');
const d = JSON.parse(fs.readFileSync(Q + 'sophie_dump.json'));
const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(d.pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(d.nrm, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(d.uv, 2)); geo.setIndex(d.idx);
const SI = Uint16Array.from(d.si), SW = Float32Array.from(d.sw), kH = d.height / 1.68;
const bi = []; d.names.forEach((nm, i) => { if (/^skirt\d+_\d+$/.test(nm)) bi.push(i); });
const spec = { kH, names: d.names, hem: { ys: d.hem.ys, bi } };
const fineOf = (x, y, z, ws) => { const o = []; for (let q = 0; q < ws.length; q += 2) o.push([ws[q], ws[q + 1]]); o.sort((a, b) => b[1] - a[1]); return o.slice(0, 4); };
const rd = (f) => ({ px: new Uint8Array(fs.readFileSync(Q + f)), W: 2048, H: 2048 });
const r = { defs: d.defs.map(q => ({ name: q.name, a: new THREE.Vector3(...q.a), b: new THREE.Vector3(...q.b), r: q.r })), dressAxes: { pivot: new THREE.Vector3(...d.pivot) }, height: d.height, clothOpt: JSON.parse(process.env.OPT || '{}'), _clothTex: { px: rd('sophie_tex.rgba'), flip: d.flipY, npx: rd('sophie_nmap.rgba'), nflip: d.nmFlip }, _clothDbg: {} };
const t0 = Date.now(); const C = buildCloth(r, geo, SI, SW, spec, fineOf); console.log('ms', Date.now() - t0, JSON.stringify(C.info));
const D = r._clothDbg, A = (x) => x ? Array.from(x) : null;
fs.writeFileSync(Q + 'off.json', JSON.stringify({ NW: D.NW, NH: D.NH, yLo: D.yLo, yHi: D.yHi, isD: A(D.isD), hemY: A(D.hemY), comp: A(D.comp), best: D.best, ga: A(D.ga), gy: A(D.gy), LW: D.LW, LH: D.LH, Lr: A(D.Lr), keptSkin: A(D.keptSkin), slit: D.slit ? { yA: D.slit.yA, th0: D.slit.th0, g0: A(D.slit.g0), g1: A(D.slit.g1), top: D.slit.top } : null,
  sp: A(C.skirt.p), lp: A(C.legs.p), NC: C.skirt.NC, NR: C.skirt.NR, NA: C.legs.NA, NL: C.legs.NL, li: A(C.legs.i), si: A(C.skirt.i), caps: C.caps }));
fs.writeFileSync(Q + 'off_stex.rgba', C.skirt.tex); if (C.skirt.ntex) fs.writeFileSync(Q + 'off_ntex.rgba', C.skirt.ntex); fs.writeFileSync(Q + 'off_ltex.rgba', C.legs.tex);
{ // rest poke test
  const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(C.skirt.p, 3)); g2.setIndex(new THREE.BufferAttribute(C.skirt.i, 1)); const mm = new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ side: 2 }));
  const L = C.legs, NA1 = L.NA + 1, lp = L.p, rc = new THREE.Raycaster(); let bad = 0, n = 0; const out = [];
  for (let s = 0; s < 2; s++) for (let j = 0; j < L.NL; j++) { const b0 = (s * L.NL + j) * NA1; let cx = 0, cy = 0, cz = 0; for (let q = 0; q < L.NA; q++) { cx += lp[(b0 + q) * 3]; cy += lp[(b0 + q) * 3 + 1]; cz += lp[(b0 + q) * 3 + 2]; } cx /= L.NA; cy /= L.NA; cz /= L.NA;
    for (let q = 0; q < L.NA; q++) { const m = b0 + q; if (!L.hid[m]) continue; n++; const o = new THREE.Vector3(cx, cy, cz), dd = new THREE.Vector3(lp[m * 3] - cx, lp[m * 3 + 1] - cy, lp[m * 3 + 2] - cz), len = dd.length(); dd.normalize(); rc.set(o, dd);
      const h = rc.intersectObject(mm, false); if (h.length && h[0].distance < len - 0.002) { bad++; out.push([s, j, q, +(len - h[0].distance).toFixed(4), +lp[m*3].toFixed(3), +lp[m*3+1].toFixed(3), +lp[m*3+2].toFixed(3), h[0].faceIndex]); } } }
  console.log('REST poke', bad, '/', n); for (const o of out.slice(0, 60)) console.log(JSON.stringify(o));
}
{ const D = r._clothDbg, L = C.legs, NA1 = L.NA + 1, lp = L.p; for (const [s, j, q] of [[1, 20, 5], [1, 23, 3], [1, 24, 9]]) { const c = D.cen[s][j], m = (s * L.NL + j) * NA1 + q, dx = lp[m * 3] - c[0], dz = lp[m * 3 + 2] - c[1], len = Math.hypot(dx, dz);
  console.log('DBG', s, j, q, 'c', c.map(v => v.toFixed(3)), 'len', len.toFixed(4), 'hit', D.skirtHit(c[0], lp[m * 3 + 1], c[1], dx / len, dz / len).toFixed(4)); } }
