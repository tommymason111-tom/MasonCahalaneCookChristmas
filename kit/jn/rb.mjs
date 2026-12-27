import { RoundedBoxGeometry as R } from 'three/addons/geometries/RoundedBoxGeometry.js';
for (const seg of [1,2,3,4]) { let t=performance.now(); const N=300; for (let i=0;i<N;i++) new R(0.5+i/1000,0.3,0.4,seg,0.03); const d=(performance.now()-t)/N; console.log(seg, new R(1,1,1,seg,.03).attributes.position.count, d.toFixed(3)+' ms each'); }
