import { handsAre, landed, handsFull } from './handsfull.js';
let H=false; handsAre(()=>H);
function run(name, ev, end){ globalThis.NOW+=1e5; const t0=globalThis.NOW; H=false; handsFull(); globalThis.NOW+=2000; const s=globalThis.NOW; let last=null, out=[];
 for(let t=0;t<end;t+=14){ globalThis.NOW=s+t; for(const e of ev) if(!e.d&&t>=e.t){e.d=1; e.f();} const f=handsFull(); if(f!==last){out.push(`${t}:${f?'full':'free'}`); last=f;} } console.log(name, out.join(' ')); }
globalThis.NOW=1e6;
run('one punch', [{t:1000,f:landed}], 4000);
run('grab 1 s, throw', [{t:1000,f:()=>H=true},{t:2000,f:()=>H=false}], 5000);
run('carry 10 s', [{t:1000,f:()=>H=true},{t:11000,f:()=>H=false}], 14000);
run('punching every 300 ms for 12 s', Array.from({length:40},(_,i)=>({t:1000+i*300,f:landed})), 16000);
