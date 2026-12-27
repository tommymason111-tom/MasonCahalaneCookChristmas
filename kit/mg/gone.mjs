// as main.js has it: the house's own remove, taken from three.js's before anybody's asked what casts. Then: things taken out with it, one at a time, nothing else going on
import * as T from 'three'; const { casters } = await import(process.argv[2]);
const g = new T.BoxGeometry(), m = new T.MeshBasicMaterial(), sc = new T.Scene(), stage = new T.Scene(), P = [];
{ const out = sc.remove; sc.remove = function (...os) { for (const o of os) if (o && o.parent === stage) stage.remove(o); return out.apply(this, os); }; }
for (let i = 0; i < 40; i++) { const G = new T.Group(), q = new T.Mesh(g, m); q.castShadow = true; G.add(q); sc.add(G); P.push(G); }
let bad = 0, n = 0; const look = () => { const A = [], B = []; sc.traverseVisible(o => { if (o.castShadow && o.isMesh) A.push(o); }); casters(sc, o => B.push(o)); n++; if (A.length !== B.length || A.some((o, i) => o !== B[i])) bad++; };
for (const how of [(G) => sc.remove(G), (G) => G.removeFromParent(), (G) => stage.add(G), (G) => G.clear()]) { const b0 = bad, n0 = n; for (let k = 0; k < 5; k++) { for (let i = 0; i < 30; i++) look(); how(P.pop()); for (let i = 0; i < 30; i++) look(); } console.log(`  ${String(how).slice(7)}: ${bad - b0} wrong of ${n - n0}`); }
