import * as THREE from 'three'; const R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/hpower/js/xmas/hero/'; const { Grid, slice } = await import(R+'cars_cut.js');
const mat=new THREE.MeshBasicMaterial(), geo=new THREE.BoxGeometry(1.7,1.3,4,24,24,40).translate(0,.75,0); const L=[{geo,M:null,kind:'skin',mat,col:null,cast:true}];
const run=(g)=>{let r;let t=performance.now(),n=0;for(;;){r=g.next();n++;if(r.done)break;}console.log('steps',n,(performance.now()-t).toFixed(0)+'ms');return r.value;};
const G=new Grid(); for(const _ of G.build(L)); const C=run(slice(L,new THREE.Vector3(0.1,0,1).normalize(),0)); console.log(C.count,C.lo.map(v=>v.toArray()),C.hi.map(v=>v.toArray()));
const L2=C.G.map(g=>({geo:g.geo[0],M:null,kind:'skin',mat,col:null,cast:true})); const C2=run(slice(L2,new THREE.Vector3(0,0,1),-1)); console.log(C2.count,C2.lo.map(v=>v.toArray()));
const s1={n:C.n,w:C.w,s:1,and:null}, s2={n:C2.n,w:C2.w,s:-1,and:s1}, o=new THREE.Vector3(-5,.8,0), d=new THREE.Vector3(1,0,0); for(const z of [-1,.6,1.5]) { o.z=z; console.log(z,G.ray(o,d,20,s1),G.ray(o,d,20,s2)); }
