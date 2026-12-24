import fs from 'fs'; import zlib from 'zlib';
const F = {}; { const b = zlib.gunzipSync(fs.readFileSync(`assets/things/sandybay.geo.tex`)); const len = b.readUInt32LE(0); F.L = JSON.parse(b.subarray(4,4+len).toString()); F.b = Buffer.from(b.subarray(4+len)); }
const r = F.L.things.celebtub.s, dv = F.b; const P=[],I=[],U=[]; for (let i=0;i<r.n*3;i++) P.push(r.lo[i%3]+dv.readUInt16LE(r.p+i*2)/65535*r.d[i%3]); for (let i=0;i<r.t*3;i++) I.push(dv.readUInt16LE(r.i+i*2)); for (let i=0;i<r.n*2;i++) U.push(dv.readUInt16LE(r.u+i*2)/65535);
const rings = new Map(); for (let i=0;i<r.n;i++) { const y=P[i*3+1].toFixed(4), R=Math.hypot(P[i*3],P[i*3+2]).toFixed(4); const k=y+' '+R; rings.set(k,(rings.get(k)||0)+1); }
console.log([...rings].sort().map(e=>e.join(':')).join('\n'));
let us=[1,1,0,0]; for (let i=0;i<r.n;i++) { us[0]=Math.min(us[0],U[i*2]); us[1]=Math.min(us[1],U[i*2+1]); us[2]=Math.max(us[2],U[i*2]); us[3]=Math.max(us[3],U[i*2+1]); } console.log('uv', us, 'px', us.map((v,i)=>v*(i%2?5120:4096)|0));
for (const y0 of [0.06,0.07,0.075,0.08,0.085]) { let n=0, cross=0; for (let t=0;t<r.t;t++) { const ys=[0,1,2].map(q=>P[I[t*3+q]*3+1]); if (Math.min(...ys)>=y0) n++; else if (Math.max(...ys)>y0+1e-4) cross++; } console.log(y0,'above',n,'cross',cross); }
