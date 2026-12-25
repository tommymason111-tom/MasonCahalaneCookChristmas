const f32=Math.fround,c=new Float32Array(3),T=new Float32Array(3),v={x:0.1,y:0.2,z:0.3};
function a(c,v){const x=f32(v.x),y=f32(v.y),z=f32(v.z);if(c[0]===x&&c[1]===y&&c[2]===z)return 0;c[0]=x;c[1]=y;c[2]=z;return 1;}
function b(c,v){T[0]=v.x;T[1]=v.y;T[2]=v.z;if(c[0]===T[0]&&c[1]===T[1]&&c[2]===T[2])return 0;c[0]=T[0];c[1]=T[1];c[2]=T[2];return 1;}
function q(c,v){c[0]=Math.sqrt(v.x);return 1;}
function m(c,v){c[0]=Math.max(v.x,v.y);return 1;}
function n(c,v){c[0]=Math.min(1,Math.abs(v.x));return 1;}
function si(c,v){c[0]=Math.sin(v.x);return 1;}
function fl(c,v){c[0]=v.x-Math.floor(v.x);return 1;}
function ex(c,v){c[0]=Math.exp(v.x);return 1;}
function pw(c,v){c[0]=v.x**2;return 1;}
function at(c,v){c[0]=Math.atan2(v.x,v.y);return 1;}
function sg(c,v){c[0]=Math.sign(v.x);return 1;}
function co(c,v){c[0]=v.x>0?v.x:v.y;return 1;}
function lp(c,v){let s=0;for(let i=0;i<3;i++)s+=v.x*i;c[0]=s;return 1;}
const run=(f)=>{for(let i=0;i<2000;i++){v.x=i*0.37;f(c,v);}let s=0;const h=process.memoryUsage().heapUsed;for(let i=0;i<2000;i++){f(c,v);}return((process.memoryUsage().heapUsed-h)/2000).toFixed(1);};
const F={a,b,q,m,n,si,fl,ex,pw,at,sg,co,lp};const f=F[process.argv[2]];for(let i=0;i<60;i++)run(f);console.log(process.argv[2],run(f));
