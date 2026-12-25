import * as THREE from 'three';
const R = (a=1)=>(Math.random()-0.5)*2*a, pick=(l)=>l[Math.random()*l.length|0];
const was = THREE.Object3D.prototype.updateMatrixWorld, wasW = THREE.Object3D.prototype.updateWorldMatrix;
await import('./still.mjs'); const { goes } = await import('./still.mjs');
const scene = new THREE.Scene(); let all=[]; const out=[];
const mk=()=>{ const o = Math.random()<0.1? new THREE.PerspectiveCamera(): Math.random()<0.2?new THREE.Bone(): Math.random()<0.3?new THREE.Group():new THREE.Mesh(); shift(o); if(Math.random()<0.15){o.matrixAutoUpdate=false;o.updateMatrix();} return o; };
const shift=(o)=>{ const k=Math.random(); if(k<0.4)o.position.set(R(5),R(5),R(5)); else if(k<0.6)o.rotation.set(R(3),R(3),R(3)); else if(k<0.8)o.quaternion.set(R(),R(),R(),R()).normalize(); else if (k<0.9) o.scale.setScalar(1+R(0.5)); else o.rotation.y+=0.1; };
const under=(o,p)=>{ for(let q=p;q;q=q.parent) if(q===o) return true; return false; };
const world=(o,p)=>{ const m=o.matrixAutoUpdate?new THREE.Matrix4().compose(o.position,o.quaternion,o.scale):o.matrix, w=p?new THREE.Matrix4().multiplyMatrices(p,m):m.clone(); return w; };
let bad=0; const check=(o,p,tag)=>{ const w=world(o,p); for(let i=0;i<16;i++) if(!Object.is(w.elements[i],o.matrixWorld.elements[i])&&w.elements[i]!==o.matrixWorld.elements[i]){ if(bad++<8)console.log('BAD',tag,o.type,o.id,o.matrixAutoUpdate,i,w.elements[i],o.matrixWorld.elements[i]); break; } for(const c of o.children) check(c,w,tag); };
for(let i=0;i<600;i++){ const o=mk(); (all.length&&Math.random()<0.7?pick(all):scene).add(o); all.push(o); }
let L=0,D=0; const _v=new THREE.Vector3();
for(let t=0;t<+process.argv[2];t++){
  const n=Math.random()*12|0; for(let k=0;k<n;k++){ const o=pick(all), z=Math.random();
    if(z<0.3) o.matrixAutoUpdate?shift(o):o.matrix.makeRotationY(R(3)).setPosition(R(3),R(3),R(3));
    else if(z<0.4){ const p=pick(all); if(!under(o,p)) (Math.random()<0.5?p.add(o):p.attach(o)); }
    else if(z<0.45){ o.removeFromParent(); out.push(o); shift(o); if(Math.random()<0.6)o.updateMatrixWorld(Math.random()<0.3); }
    else if(z<0.55&&out.length){ const q=out.pop(); if(!q.parent) scene.add(q); }
    else if(z<0.65) o.getWorldPosition(_v);
    else if(z<0.75){ const x=o.position.clone(), q=pick(all); shift(o); (Math.random()<0.5?q:o).updateWorldMatrix(true,Math.random()<0.5); if(Math.random()<0.7)o.position.copy(x); }
    else if(z<0.85){ const x=o.position.clone(); shift(o); o.updateMatrixWorld(Math.random()<0.5); if(Math.random()<0.7)o.position.copy(x); }
    else if(z<0.88){ o.matrixAutoUpdate=!o.matrixAutoUpdate; if(!o.matrixAutoUpdate&&Math.random()<0.5)o.updateMatrix(); }
    else if(z<0.9){ o.updateMatrix(); }
    else if(z<0.92){ const x=scene.position.x; scene.position.x=R(3); pick(all).updateWorldMatrix(true,false); if(Math.random()<0.8)scene.position.x=x; }
    else if(z<0.96){ const g=mk(); pick(all).add(g); all.push(g); if(all.length>700){ const y=all[5+(Math.random()*600|0)]; if(!y.children.length){ y.removeFromParent(); all=all.filter(u=>u!==y); } } }
    else o.visible=!o.visible; }
  for(const o of all) { let r=o; while(r.parent) r=r.parent; if(r!==scene&&!out.includes(r)) out.push(r); }
  if(Math.random()<0.02){ scene.updateMatrixWorld(true); } else scene.updateMatrixWorld(); check(scene,null,'t'+t); const [l,d]=goes(scene); L+=l; D+=d; }
console.log('bad',bad,'looked',L,'worked out',D);
