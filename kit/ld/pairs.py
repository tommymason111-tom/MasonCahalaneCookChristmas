import re,sys,glob,statistics as st
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/'
for tag in sys.argv[1:]:
    R={}
    for f in sorted(glob.glob(S+f'pr_{tag}_*.txt')):
        t=open(f,errors='ignore').read(); p=f.split('_')[-2]
        if not re.search(r'^exit',t,re.M): print(f.split('/')[-1],'not back'); continue
        for m in re.finditer(r'(OLD|NEW) (\S+): button.*?IN (\d+) ms.*?, (\d+) there(.*?)(?=(?:OLD|NEW) \S+: button|$)',t,re.S):
            b=m[5]; a=re.search(r'AFTER THE LAST: \d+ ms, fair (\d+)',b); g=re.search(r'lights: \d+ pictures, gap middle (\d+) 1in20 (\d+) worst (\d+), over 50: (\d+) over 100: (\d+)',b); c=re.search(r'choosing: \d+ pictures, gap middle (\d+) 1in20 (\d+) worst (\d+), over 50: (\d+) over 100: (\d+)',b); h=re.search(r'each half second: (.*)',b); sh=re.search(r'(\d+) shaders; early ([\d,]*)',b)
            R.setdefault((p,m[1]),[]).append((int(m[3]),int(a[1]) if a else 0,g and g.groups(),c and c.groups(),h and h[1],m[4],sh and sh.groups()))
    for k in sorted(R,key=lambda k:(k[0],k[1]=='NEW')):
        v=R[k]; print(tag,k[0],k[1],f'middle {st.median(x[0] for x in v):.0f} ms, fair {st.median(x[1] for x in v):.0f}','| all',sorted(x[0] for x in v),'fair',sorted(x[1] for x in v),'| there',{x[5] for x in v},'| shaders',{x[6] for x in v if x[6]})
        q=lambda i,j: [int(x[i][j]) for x in v if x[i]]
        print('      choosing gaps: middle',st.median(q(3,0)),'over 50',q(3,3),'over 100',q(3,4),'worst',q(3,2),'| after: middle',st.median(q(2,0)),'over 50',q(2,3),'over 100',q(2,4),'worst',q(2,2)); print('      house',' / '.join(x[4] for x in v if x[4]))
