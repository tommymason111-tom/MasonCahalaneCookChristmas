import { Rope, plan, HOLD, S } from './rope.mjs';
const roof=(x,z)=>{ // two rows of bungalows, 9 wide with gaps of 6, hipped
  const row=(z0,z1)=>{ if(z<z0||z>z1) return 0; const k=((x%15)+15)%15; if(k>9.8) return 0; return 2.5+Math.min(k,9.8-k,z-z0,z1-z)*0.58; }; return Math.max(row(-14,0),row(23.5,34)); };
const world={outer:{x0:-40,x1:40,z0:-18.7,z1:30},top:roof};
function run(name,{p0,v0=[0,0,0],s,h,whip,quick,far,sky}){ const p={x:p0[0],y:(p0[1]||0)+HOLD,z:p0[2]},v={x:v0[0],y:v0[1],z:v0[2]},R=new Rope(),out={}; const q=plan(p,v,{x:h[0],y:.7,z:h[1]},world,out,sky?0:far); q.best=q.G=q.clear=0; v.y=Math.max(v.y,sky?3:Math.min(7.5,Math.max(3,Math.sqrt(14*Math.max(0,q.low-p.y))))); R.hold(p,v,q); if(!sky) R.tie(p,s,whip,quick);
 const o={reel:0,sx:0,sz:0}; let line=[],mx=0,low=9,pv={...v},t=0,rel=null,h0=Math.atan2(v.z||h[1],v.x||h[0]),dist=0; const dt=1/72; for(;t<3.2;t+=dt){ if(R.on){R.swing(p,v,dt,world,o); if(R.done|| (R.ripe&&R.angle>.8)){rel=[t.toFixed(2),R.angle.toFixed(2),R.done?'done':'ripe'];R.letGo();}} else R.fly(p,v,dt,world,o); p.x+=v.x*dt;p.y+=v.y*dt;p.z+=v.z*dt; dist+=Math.hypot(v.x,v.z)*dt; const a=Math.hypot(v.x-pv.x,v.y-pv.y,v.z-pv.z)/dt; mx=Math.max(mx,a); pv={...v}; low=Math.min(low,p.y-HOLD-roof(p.x,p.z)); if(Math.round(t*72)%14===0) line.push(`${p.x.toFixed(0)},${(p.y-HOLD).toFixed(1)},${p.z.toFixed(0)}@${Math.hypot(v.x,v.y,v.z).toFixed(0)}`); if(p.y<HOLD) break; }
 console.log(name,'| let go',rel&&rel.join(' '),'went',dist.toFixed(0)+'m in',t.toFixed(1)+'s feet off',low.toFixed(2),'hardest',mx.toFixed(0),'turned',R.turned.toFixed(2)); console.log('   ',line.join('  ')); }
const s=(x,y,z)=>({x,y,z});
run('sky down the road',{p0:[-20,0,12],h:[1,0],sky:1});
run('house dead ahead (12 m)',{p0:[4.9,0,12],s:s(4.9,2.4,0),h:[0,-1],far:12,whip:.9,quick:1.1});
run('house dead ahead (6 m)',{p0:[4.9,0,6],s:s(4.9,2.4,0),h:[0,-1],far:6,whip:.9,quick:1.1});
run('house ahead, sky (6 m)',{p0:[4.9,0,6],h:[0,-1],sky:1});
run('roof on the left, by it',{p0:[-20,0,12],s:s(-10,3,1),h:[.99,-.1],far:10,whip:.5,quick:.9});
run('the same, going 18',{p0:[-20,4,12],v0:[18,3,0],s:s(0,3,1),h:[.99,-.1],far:20,whip:.5,quick:.9});
for (const q of [1.5,2]) { const r=9, o=-Math.asin(2.5/r), hx=Math.cos(o), hz=Math.sin(o); run('lamp post, '+q,{p0:[-9,0,10],s:s(0,4,10),h:[hx,hz],far:r*Math.cos(o),whip:2.3,quick:q}); }
run('lamp post, going 18',{p0:[-14,3,10],v0:[18,0,0],s:s(0,4,10),h:[Math.cos(-.18),Math.sin(-.18)],far:14,whip:2.3,quick:1.5});
run('sky, going 18',{p0:[-20,4,12],v0:[18,3,0],h:[1,0],sky:1});
