import re,sys
for f in sys.argv[1:]:
    runs=[];cur=[]
    for l in open(f):
        m=re.search(r'\s(-?\d+) (\S+)\s+len (\d+) pics (\d+) page (\d+) \(own (\d+)\) emu (\d+) prog (\d+) gc (\d+) idle (\d+) longest (\d+); sent ([\d.]+)\+([\d.]+)',l)
        if m: cur.append((int(m[1]),m[2])+tuple(float(x) for x in m.groups()[2:]))
        m=re.search(r'(OLD|NEW) (\S+): button.*IN (\d+)',l)
        if m:
            if runs: runs[-1][3]=cur
            runs.append([m[1],m[2],int(m[3]),None]); cur=[]
    if runs: runs[-1][3]=cur
    print(f.split('/')[-1])
    for r in runs:
        rows=r[3] or []; names=[x[1] for x in rows]
        if 'go' not in names: print(r[:3],'no go',names[:3]); continue
        g=max(i for i,x in enumerate(names) if x=='go'); A=rows[g:]
        print(' ',r[0],r[1],'IN %.1f s'%(r[2]/1000),'after the last card: pictures %d page %d (own %d) prog %d idle %d sent %.0f+%.0f MB'%tuple(sum(x[i] for x in A) for i in (3,4,5,7,9,11,12)), '| before: pics %d page %d'%tuple(sum(x[i] for x in rows[:g]) for i in (3,4)))
        print('     ',' '.join('%s:%d/%d'%(x[1],x[3],x[4]) for x in A if x[4]>30))
