let bad=0; for (let t=0;t<60;t++){ const X=8+Math.floor(Math.random()*60), Z=3+Math.floor(Math.random()*60), F=new Uint8Array(X*Z).map(()=>Math.random()<0.96?1:0), a=[], b=[];
for (let k=0;k<F.length;k++){ if(!F[k]) continue; const i=k%X,j=Math.floor(k/X); let room=true; for(let dj=-2;dj<=2&&room;dj++) for(let di=-2;di<=2;di++){ const m=(j+dj)*X+(i+di); if(i+di<0||i+di>=X||j+dj<0||j+dj>=Z||!F[m]){room=false;break;} } if(room) a.push(k);}
const five=new Uint8Array(X); for (let k=0,j=0;j<Z;j++) for (let i=0,run=0;i<X;i++,k++){ run=F[k]?run+1:0; if(i<4) continue; if(run<5) five[i-2]=0; else if(++five[i-2]>=5){ five[i-2]=5; b.push(k-2-2*X);} }
if (a.join()!==b.join()) bad++; } console.log('bad', bad);
