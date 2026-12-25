import re,sys
f,which=sys.argv[1],int(sys.argv[2]); L=open(f).read().split('\n'); ix=[i for i,l in enumerate(L) if ' marks from going in' in l]; a=ix[which]; b=ix[which+1] if which+1<len(ix) else len(L)
for l in L[a:b]:
    if re.search(r'(choosing|lights|house): \d+ pictures|NEW|OLD|marks',l) : print(l[:700 if 'marks' in l else 330])
    m=re.search(r'([\d.]+) ms \(rubbish ([\d.]+)\) (\w+) at (\d+)(?: in (\S+))?: (.*?) \| (.*)',l)
    if m and m[3]!='house':
        P=[p for p in m[7].split(' | ')]; seen=[]
        for p in P:
            q=re.match(r'([\d.]+) (\S+)@(\S+)',p)
            if q and not re.search(r'three\.module|frame@|tick@|stereo|early\.js|lightvol',p): seen.append(q[1]+' '+q[2]+'@'+q[3])
        print(f"{m[1]:>6} gc{m[2]} {m[3][:4]} {m[4]:>6} {m[5] or '':12} {m[6][:52]:52} {'; '.join(seen[:9])}")
