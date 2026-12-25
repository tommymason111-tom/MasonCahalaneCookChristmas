import fs from 'node:fs'; import * as THREE from 'three';
const S = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad', R = process.env.ROOT || S + '/t/trees';
const G = await import(R + '/js/greens.js'), H = await import(R + '/js/greens_tewkes.js');
const geo = (id) => { const q = JSON.parse(fs.readFileSync(`${S}/gr/shape_${id}.json`))[0], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(q.p), 3)); g.setIndex(q.i); return g; };
const sun = new THREE.DirectionalLight(); sun.position.set(1, 2, 1);
for (const id of Object.keys(H.TAKES)) { const g = geo(id), B = new G.Bed(), I = new G.Bed(); try { await H.grow({ room: { sun, scale: 1.1 }, scene: null, list: [{ s: { id }, m: new THREE.Matrix4().makeScale(1.1, 1, 1.1), g }], S: B, I, step: async () => {} }); } catch (e) { console.log(id, 'ERR', e.stack.split('\n').slice(0, 3).join(' ')); continue; }
  let keep = 0; for (let t = 0; t < g.index.count; t += 3) { const p = g.attributes.position, a = [0, 1, 2].map(j => g.index.getX(t + j)), c = (f) => a.reduce((s, i) => s + p[f](i), 0) / 3; if (H.TAKES[id](c('getX'), c('getY'), c('getZ'), t / 3, g)) keep++; }
  const bb = (b) => { const x = new THREE.Box3().setFromArray(b.p); return [x.min, x.max].map(v => v.toArray().map(e => +e.toFixed(2)).join()).join(' .. '); }; g.computeBoundingBox(); console.log(id, 'was', g.index.count / 3, 'kept', keep, 'grown', B.i.length / 3, 'indoors', I.i.length / 3, 'bits', B.pieces.length, 'nan', [...B.p, ...I.p].some(v => !Number.isFinite(v)), 'box', bb(B.i.length ? B : I), '| was', [g.boundingBox.min, g.boundingBox.max].map(v => v.toArray().map((e, i) => +(e * [1.1, 1, 1.1][i]).toFixed(2)).join()).join(' .. ')); }
process.exit(0);
