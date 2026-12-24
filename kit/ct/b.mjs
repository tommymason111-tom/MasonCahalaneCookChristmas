import {load,shape,comps} from './load.mjs'; import fs from 'fs'; const F=load(); const src=fs.readFileSync('js/levels/clubin.js','utf8'); const SEATS=JSON.parse(src.match(/SEATS = (\[\[.*?\]\]);/s)[1]);
const G={}; for(const lv of ['near','far'])for(const [k,r] of Object.entries(F.list[lv])){const g=shape(F,r);G[lv+k]={g,C:comps(g)};}
SEATS.forEach(([x,z,yaw,h],i)=>{ const c=Math.cos(yaw),s=Math.sin(yaw), low=h<0.45&&h>0.43; const B=h>0.7?{w:.27,a:-.30,b:.27,y:1.1}:low?{w:.23,a:-.23,b:.23,y:.47}:{w:.275,a:-.35,b:.24,y:.95}; const out=[];
 for(const k in G){ const {g,C}=G[k]; let t=0,n=0; for(const q of C){ if(q.hi[1]>B.y||q.lo[0]<x-.5||q.hi[0]>x+.5||q.lo[2]<z-.5||q.hi[2]>z+.5)continue; let ok=true; for(const a of q.t){for(let j=0;j<3&&ok;j++){const v=g.ix[a+j]*3,dx=g.p[v]-x,dz=g.p[v+2]-z,lx=dx*c-dz*s,lz=dx*s+dz*c; if(Math.abs(lx)>B.w||lz<B.a||lz>B.b)ok=false;}if(!ok)break;} if(ok){t+=q.t.length;n++;} } if(t)out.push(k+':'+t+'/'+n); }
 console.log(i,h,x,z,out.join('  ')); });
