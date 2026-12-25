import re,glob
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/walkp/lg2_c_'
for d in ('questroad','questclub','iphoneroad','iphoneclub'):
    for w in ('o','n','n2'):
        try: t=open(S+d+w+'.txt').read()
        except: continue
        if 'NAMES LOOKED' not in t: print(d,w,'not yet'); continue
        a,b=t.split('NAMES LOOKED UP LATE',1); a=a.split('ANS',1)[1]; n,u=b.split('\nUP',1)
        gun=lambda l: re.match(r'(out|shot) ',l)
        A=[l for l in a.splitlines() if gun(l)]; N=[l for l in n.splitlines() if gun(l)]; U=[l for l in u.splitlines() if gun(l) and 'paintaside' not in l and '| gl' not in l]
        kb=0; ms=0
        big=[]
        for l in U:
            p=[x.strip() for x in l.split('|')]; k=int(p[2][:-1]); 
            if k<60: continue
            kb+=k; ms+=float(p[4].split()[0]); big.append(p[0]+' '+p[2]+' '+p[3][:9]+' '+p[5][-44:])
        print(d,'was' if w=='o' else 'NOW','| shaders made at a gun',sum('| NEW |' in l for l in A),'first drawn',len(A),'| names looked up then',len(N),'| pictures sent then',len(big),f'{kb/1024:.1f} MB {ms:.0f} ms')
        for l in N: print('     name:',l[:110])
        for l in big[:9]: print('     sent:',l[:120])
