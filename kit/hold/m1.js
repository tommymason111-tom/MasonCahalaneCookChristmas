(() => { const { H, G, V, THREE } = L, h = H.right, g = G.right, out = {}; g.position.set(0,0,0); g.rotation.set(0,0,0);
 const pos = (n) => { const v = new THREE.Vector3(); h.bones[n].getWorldPosition(v); return v.toArray().map(x => +(x*1000).toFixed(1)); };
 for (const c of [0, 0.4, 0.7, 1]) { for (const f in h.curl) h.curl[f] = c; h.update(); g.updateMatrixWorld(true); const o = {}; for (const n in h.bones) o[n.replace('-finger','').replace('phalanx-','')] = pos(n).join(','); out[c] = o; }
 return JSON.stringify(out, null, 1); })()
