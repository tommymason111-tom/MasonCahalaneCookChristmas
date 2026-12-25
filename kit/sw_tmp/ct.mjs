import { Climb } from './climb.mjs';
const V=(x,y,z)=>({x,y,z}); 
for (const ry of [0,0.7,2.4]) { const b={x:20,z:5,c:Math.cos(ry),s:Math.sin(ry),x0:-6,x1:6,z0:-3,z1:3,y1:2.6,base:0,home:{}};
 const loc=(x,z)=>{const dx=x-b.x,dz=z-b.z;return [dx*b.c-dz*b.s,dx*b.s+dz*b.c];};
 const tops={P:{stops:{at:()=>[b]}},what:'',at(x,z){const [u,v]=loc(x,z);if(Math.abs(u)<6.5&&Math.abs(v)<3.5){this.what='home';return 4-Math.abs(v)*0.4;}this.what='ground';return 0;}};
 const B={tops,floor:()=>0,ray:()=>null,pos:V(0,0,0)}; const c=new Climb({body:B},{});
 for (const [fu,fv,du,dv] of [[0,3.45,0,-1],[6.4,1,-1,0],[-6.4,-1,1,0],[1,-3.4,0.3,0.95],[0,3.45,0,1]]) { const w=(u,v)=>[b.x+u*b.c+v*b.s,b.z-u*b.s+v*b.c], [x,z]=w(fu,fv), dx=du*b.c+dv*b.s, dz=-du*b.s+dv*b.c; const q=c.wall(V(x,1.5,z),V(dx,0,dz),0.7); console.log(ry,[fu,fv],q&&[q.d.toFixed(2),q.what,'n.d',(q.nx*dx+q.nz*dz).toFixed(2),'at',loc(q.x,q.z).map(a=>a.toFixed(2)).join()].join(' '), 'eave', c.eaves(x,1.5,z).toFixed(2)); } }
