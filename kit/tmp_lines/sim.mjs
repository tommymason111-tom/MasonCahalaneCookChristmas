import Say,{MOMENTS} from './say_t.mjs'; import {WHOSE} from './lines.mjs';
const out=[]; let T=0; const P=(id,x,n)=>({id,neighbour:n,rag:{mesh:1,mode:'anim',root:{x,y:1,z:0}},speakT:0,fill:n?l=>l.replace('{you}','Jimmy'):undefined,N:n?{t:0}:null,say(t,p){out.push([T.toFixed(1),id,p,t]);return true;}});
const cast=['joan','lisa','karen','paul','michael','sophie','tommy','charli'].map((i,k)=>P(i,k+1)); const on=['hettie','len','reg'].map((i,k)=>P(i,k*2+3,true));
const g={me:'jimmy',cast,npc:{on},player:{head:{x:0,y:1.7,z:0}},life:{t:0},hud:{toast:t=>out.push([T.toFixed(1),'JIMMY','-',t])},who:i=>cast.find(c=>c.id===i)};
const H={g,on:'mighty',me(id=this.on){return{name:'<'+({mighty:'SuperJim',tinsel:'SpiderJim',snow:'JimCrawler',sunny:'Jimtry'})[id]+'>'}}}; const L=new Say(H); L.on('mighty'); let silent=[];
const run=s=>{ for(let i=0;i<s*30;i++){ T+=1/30; g.life.t=T; L.update(1/30);} };
for(const id of ['tinsel','mighty','snow','sunny']){ H.on=id; for(const m of MOMENTS){ const a=out.length; L.say(m,{who:/wrap|hang|lift|throw|take|left|swap|steal|boo|soft|down|warmed|shades|yank|decorated|unwrap|low|past|sofa|cracker|blown|singed|slump|shelf/.test(m)?cast[(a*7)%8]:undefined,owner:m.startsWith('car')||m==='finger'||m==='dress.car'?['captur','ecosport','juke','bmw',undefined][a%5]:undefined,must:Math.random()<.2}); run(5); if(out.length===a) silent.push(id+':'+m);} }
console.log(out.length,'said; silent',silent.join(' ')); const un=out.filter(o=>!o[3]||/\{|undefined/.test(o[3])); console.log('bad',un.slice(0,5)); for(let i=0;i<26;i++) console.log(out[Math.floor(out.length*i/26)].join(' | '));
// swinging every picture for a minute: how much talk?
const a=out.length,t0=T; for(let i=0;i<1800;i++){ T+=1/30; L.say('swing'); if(i%60===0) L.say('fast'); if(i%200===0) L.say('land'); L.update(1/30);} console.log('a minute of swinging:',out.length-a);
let h0; for(let i=0;i<1e5;i++) L.say('swing'); global.gc&&gc(); h0=process.memoryUsage().heapUsed; const n0=process.hrtime.bigint(); for(let i=0;i<1e6;i++) L.say('swing'); console.log('per call ns',Number(process.hrtime.bigint()-n0)/1e6,'bytes',(process.memoryUsage().heapUsed-h0)/1e6);
