import re,sys
leg='first 10 s'
def val(s,*names):
    t=0
    for n in names:
        for m in re.finditer(r'(?:^|\| )([\d.]+) '+re.escape(n)+r'(?=[ :])[^|]*',s): t+=float(m[1]); break
    return t
for f in sys.argv[1:]:
    L=open(f).read().split('\n')
    for i,l in enumerate(L):
        m=re.search(r's (new|old|mid) '+leg+r' A PICTURE \((\d+), busy ([\d.]+)\): itself (.*)',l)
        if not m: continue
        w=L[i+1].split('CALLS',1)[1].strip().replace('_old/js/','').replace('_mid/js/','')
        c=val(w,'updateCast'); d=val(w,'renderScene'); sh=val(w,'sm.render'); pr=val(w,'projectObject'); fr=max([float(x) for x in re.findall(r'([\d.]+) (?:frame|\(anon\)) xmas/main',w)]+[0]); u=val(w,'updateMatrixWorld')
        print('%s %s n%s busy %5.1f frame %5.1f cast %4.2f scene %4.2f shadow %4.2f | shadow/cast %.2f shadow/scene %.2f scene/cast %.2f frame/cast %.2f busy/cast %.1f'%(f[-8:-4],m[1],m[2],float(m[3]),fr,c,d,sh,sh/c if c else 0,sh/d if d else 0,d/c if c else 0,fr/c if c else 0,float(m[3])/c if c else 0))
