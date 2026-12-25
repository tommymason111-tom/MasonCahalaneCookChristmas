import re,sys
for f in sys.argv[1:]:
    print(f.split('/')[-1]); rows=[]
    for l in open(f):
        m=re.search(r'\s(-?\d+) (\S+)\s+len (\d+) pics (\d+) page (\d+) \(own (\d+)\) emu (\d+) prog (\d+) gc (\d+) idle (\d+) longest (\d+); sent ([\d.]+)\+([\d.]+)',l)
        if m: rows.append((int(m[1]),m[2])+tuple(float(x) for x in m.groups()[2:])); continue
        m=re.search(r'(OLD|NEW) (\S+): button.*IN (\d+)',l)
        if not m: continue
        names=[x[1] for x in rows]; print(' ',m[1],m[2],'IN %.1f s'%(int(m[3])/1000), end=' ')
        if 'go' not in names: print('no go'); rows=[]; continue
        g=max(i for i,x in enumerate(names) if x=='go'); A=rows[g:]
        print('after the last card: pictures %d page %d (own %d) prog %d idle %d sent %.0f+%.0f MB'%tuple(sum(x[i] for x in A) for i in (3,4,5,7,9,11,12)), '| before: pics %d page %d'%tuple(sum(x[i] for x in rows[:g]) for i in (3,4)))
        print('     ',' '.join('%s:%d/%d'%(x[1],x[3],x[4]) for x in A if x[4]>30)); rows=[]
