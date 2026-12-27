import { readFileSync } from 'fs';
// the ring: does it go over every half metre once, nearest first?
let cx=NaN,cz=NaN,ring=0,step=0,TILE=0.5; const seen=new Map(); let calls=0;
const go=(x,z,r=11)=>{const i0=Math.floor(x/TILE),j0=Math.floor(z/TILE); if(!(Math.abs(i0-cx)<6&&Math.abs(j0-cz)<6)){cx=i0;cz=j0;ring=step=0;} for(let look=0;look<60;look++){ if(ring*TILE>r)return false; const side=2*ring,n=Math.max(1,4*side); if(step>=n){step=0;ring++;continue;} const q=side?Math.floor(step/side):0,k=side?step%side-ring:0; step++; const i=cx+(q===0?k:q===1?ring:q===2?-k:-ring), j=cz+(q===0?-ring:q===1?k:q===2?ring:-k), key=(i+4096)*8192+j+4096; if(!seen.has(key)){seen.set(key,[i,j,ring]);return true;} else calls++; } return true;};
let n=0; while(go(3.2,-4.1)) n++; const R=22; let miss=0; for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++) if(!seen.has((cx+i+4096)*8192+cz+j+4096)) miss++; console.log('worked out',n,'of',(2*R+1)**2,'missed',miss,'asked twice',calls);
