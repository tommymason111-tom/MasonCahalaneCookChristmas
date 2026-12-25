import json,sys,numpy as np,subprocess,os
SR=44100; id,T,W=sys.argv[1:4]; J=json.load(open(f'{W}/{id}.json')); M=json.loads(open(f'{T}/js/xmas/hero/theme_map.js').read().split('export default ')[1].rstrip().rstrip(';'))[id]
p=subprocess.run(['ffmpeg','-loglevel','error','-i',f'{T}/assets/theme/{id}.opus','-f','f32le','-ar',str(SR),'-ac','2','-'],capture_output=True); X=np.frombuffer(p.stdout,'<f4').reshape(-1,2).T.astype(np.float32); print('decoded',X.shape[1]/SR,'said',M['secs'])
def curve(ev,t,v0):      # what a sound card makes of a list of set / ramp / ease
    y=np.full(len(t),v0,float); ev=sorted(enumerate(ev),key=lambda q:(q[1][1],q[0])); ev=[e for _,e in ev]; cur=v0; ct=0
    for i,e in enumerate(ev):
        nt=ev[i+1][1] if i+1<len(ev) else 1e9; m=t>=e[1]
        if e[0]=='set': cur=e[2]; y[m]=cur
        elif e[0]=='lin': a=(t>=ct)&(t<e[1]); y[a]=cur+(e[2]-cur)*(t[a]-ct)/max(1e-9,e[1]-ct); cur=e[2]; y[m]=cur
        else: y[m]=e[2]+(cur-e[2])*np.exp(-(t[m]-e[1])/e[3]); cur=e[2]+(cur-e[2])*np.exp(-(nt-e[1])/e[3]) if nt<1e8 else e[2]
        ct=e[1]
    return y
L=int(236*SR); Y=np.zeros((2,L),np.float32)
for s in J['src']:
    i0=int(np.ceil(s['t']*SR)); end=s.get('end') or 235; i1=min(L,int(end*SR)); 
    if i1<=i0: continue
    t=np.arange(i0,i1)/SR; r=curve(s['rate'],t,1.0); pos=s['off']+(s['t']*0+np.concatenate([[0],np.cumsum(r[:-1])])/SR)+(i0/SR-s['t'])*r[0]
    if s['loop']: n=s['b']-s['a']; k=pos>=s['b']; pos[k]=s['a']+(pos[k]-s['a'])%n; ok=np.ones(len(t),bool)
    else: ok=pos<s['off']+(s['dur'] if s.get('dur') else 99)
    q=np.clip(pos*SR,0,X.shape[1]-2); j=q.astype(int); w=q-j; g=curve(s['g'],t,1.0)*ok; Y[:,i0:i1]+=(X[:,j]*(1-w)+X[:,j+1]*w)*g
Y*=0.95; end=[n for n in J['notes'] if n[0]=="time's up"][0][1]; on=4.2
e=np.sqrt((Y**2).mean(0)); n=SR//10; E=20*np.log10(np.sqrt((Y[:,:L//n*n]**2).mean(0).reshape(-1,n).mean(1))+1e-9)
A=E[int((on)*10):int(end*10)]; print('quietest tenth of a second from transforming to time\'s up: %.1f dB, at %.1fs; loudest %.1f; average %.1f'%(A.min(),A.argmin()/10,A.max(),A.mean()),' highest',round(float(abs(Y).max()),2))
D=np.abs(np.diff(Y,n=2,axis=1)).max(0); U=[]      # a click: a jump in the second difference far over what's normal just around it
bars=[l[0] for l in J['log']]; 
for b in bars:
    c=int(b*SR); a=D[max(0,c-3000):c+60].max() if c>3000 else 0; ref=np.percentile(D[max(0,c-40000):c+40000],99.9); U.append(a/ref)
print('worst step where parts change, against the loudest thousandth nearby: %.2f'%max(U)); 
for a in range(0,230,10): print('%3ds %6.1f'%(a,20*np.log10(np.sqrt((Y[:,a*SR:(a+10)*SR]**2).mean())+1e-9)),end=' | ')
print(); g=min(1.3,0.95/abs(Y).max()); subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','128k',f'{W}/full_{id}.mp3'],input=(Y*g).T.astype('<f4').tobytes())
