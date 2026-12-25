# nightroot.py <worktree> <out folder> [the worktree the light's in] : the same game, with the night's light where the day's is, for looking at (links to everything else)
import sys,os,json,struct
W,O=sys.argv[1:3]; L=sys.argv[3] if len(sys.argv)>3 else W; os.makedirs(O+'/assets/light',exist_ok=True)
def link(a,b):
    if os.path.lexists(b): os.remove(b)
    os.symlink(a,b)
for f in os.listdir(W):
    if f not in('.git','assets'): link(f'{W}/{f}',f'{O}/{f}')
for f in os.listdir(W+'/assets'):
    if f!='light': link(f'{W}/assets/{f}',f'{O}/assets/{f}')
def rd(f): d=open(f,'rb').read(); n=struct.unpack('<I',d[:4])[0]; return json.loads(d[4:4+n]),d[4+n:]
for f in os.listdir(W+'/assets/light'):      # (what only the game's own folder has: the evening's clouds)
    if not os.path.exists(f'{L}/assets/light/{f}'): link(f'{W}/assets/light/{f}',f'{O}/assets/light/{f}')
for f in os.listdir(L+'/assets/light'):
    p=f'{O}/assets/light/{f}'
    if f.endswith('_night.lit') or f[:-4]+'_night.lit' in os.listdir(L+'/assets/light'): continue
    link(f'{L}/assets/light/{f}',p)
for P in('tewkes','sandybay'):
    n=f'{L}/assets/light/{P}_night.lit'
    if not os.path.exists(n): continue
    j,b=rd(f'{L}/assets/light/{P}.lit'); q,c=rd(n); assert q['n']==j['n']; pic=c[:q['pic']['len']]; vol=c[q['vol']['at']:q['vol']['at']+q['vol']['len']]; bits=b[j['bits']['at']:j['bits']['at']+j['bits']['len']]
    j['pic']={**q['pic']}; j['vol']={**q['vol']}; j['bits']=dict(at=len(pic)+len(vol),len=len(bits)); J=json.dumps(j,separators=(',',':')).encode(); J+=b' '*(-len(J)%4); p=f'{O}/assets/light/{P}.lit'
    if os.path.lexists(p): os.remove(p)
    open(p,'wb').write(struct.pack('<I',len(J))+J+pic+vol+bits); print(P,os.path.getsize(p))
