import * as THREE from 'three'; const R=()=>Math.random()*2-1;
const early=new THREE.Object3D();
const ref=await import(process.env.S+'/drk/three/package/build/three.module.min.js').catch(()=>null);
await import('./still3.mjs'); const T2=ref; console.log('second copy', !!T2 && T2.Euler!==THREE.Euler);
let bad=0,n=0; const O=['XYZ','YXZ','ZXY','ZYX','YZX','XZY'];
const eq=(a,b)=>Object.is(a,b)||a===b;
for(let k=0;k<400;k++){ const a=k===0?early:new THREE.Object3D(), b=new T2.Object3D(); for(let i=0;i<200;i++){ const z=Math.random(),x=R()*4,y=R()*4,w=R()*4,v=R(); const o=O[Math.random()*6|0];
  for(const t of [a,b]) { const M=t===a?THREE:T2; if(z<0.25) t.quaternion.set(x,y,w,v).normalize(); else if(z<0.4) t.rotation.x=x; else if(z<0.5) t.rotation.y+=y; else if(z<0.55) t.rotation.order=o; else if(z<0.65) t.rotation.set(x,y,w); else if(z<0.7) t.rotation.copy(new M.Euler(x,y,w,o)); else if(z<0.75) t.rotateY(x); else if(z<0.8) t.lookAt(x,y,w); else if (z<0.85){ const c=t.clone(); t.quaternion.copy(c.quaternion);} else if(z<0.9) t.rotation.setFromQuaternion(new M.Quaternion(x,y,w,v).normalize(),o); else if(z<0.95) t.rotation.setFromVector3(new M.Vector3(x,y,w)); else t.quaternion.slerp(new M.Quaternion(x,y,w,v).normalize(),0.5); }
  if(Math.random()<0.5){ n++; const p=a.rotation,q=b.rotation; if(!(eq(p.x,q.x)&&eq(p.y,q.y)&&eq(p.z,q.z)&&p.order===q.order)) { if(bad++<5) console.log(z,p.x,q.x,p.order,q.order); } }
  const p=a.quaternion,q=b.quaternion; if(!(eq(p.x,q.x)&&eq(p.w,q.w)&&eq(p.y,q.y)&&eq(p.z,q.z))) { if(bad++<5) console.log('Q',z); } } }
console.log('bad',bad,'of',n);
const L=Array.from({length:2000},()=>new THREE.Bone()); let t=performance.now(); for(let j=0;j<500;j++) for(const o of L) o.quaternion.set(0.1,0.2,j*1e-4,0.9); console.log('mine',((performance.now()-t)/1e6*1e6).toFixed(0),'ns'); const L2=Array.from({length:2000},()=>new T2.Bone()); t=performance.now(); for(let j=0;j<500;j++) for(const o of L2) o.quaternion.set(0.1,0.2,j*1e-4,0.9); console.log('three',((performance.now()-t)).toFixed(0),'ns each');
