import re,sys
rows=[]
for p in sys.argv[1:]:
    cur=None
    for l in open(p,errors='replace'):
        m=re.search(r'(\w+)_quest \d+s (OLD|NEW) HEADSET jimmy:(\w+):roam (FIRST|SECOND) VISIT(?: \(last time jimmy:(\w+))?.*?LAST BUTTON TO IN ([\d.]+) s.*?last was ([\d.]+) s',l)
        if m: cur=dict(run=m[1],v=m[2],h=m[3],was=(m[5] or m[3]) if m[4]=='SECOND' else 'first',door=float(m[6]),press=float(m[7])); rows.append(cur); continue
        if cur is None: continue
        if 'from opening:' in l: cur['b']=[(a,float(b)) for a,b in re.findall(r'([\w-]+) (\d+\.\d+)',l.split('from opening:')[1])]
        if 'after it:' in l:
            t=cur['press']; A=[]
            for a,b in re.findall(r'([()\w-]+) (-?\d+)(?: \||\s*$)',l.split('after it:')[1]): A.append((a,t)); t+=float(b)/1000
            cur['a']=A[1:]
def last(M,k,start=0):
    q=[t for a,t in M if a==k and t>=start]; return q[-1] if q else None
print('run      v   house    last     door | build  bits  details link  names send  ready(look round)   finished at / pressed at')
for r in rows:
    M=r.get('b',[])+r.get('a',[]); s=last(M,'begun'); 
    g=lambda k:last(M,k,s)
    fin=(g('sent') and r['press']+r['door']) ; T=[s,g('atlas'),g('light'),g('details'),g('linked'),g('warm-geo') if g('warm-geo') else None,g('shapes-gone'),g('walls'),g('sent'),g('nearly')]
    if g('compiled') is None or None in (T[1],T[2],T[4]): print(r['run'],r['v'],r['h'],r['was'],r['door'],'?',[x and round(x,1) for x in T]); continue
    d=lambda a,b: '%5.2f'%(b-a) if a is not None and b is not None else '    ?'
    snd0=min(x for x in (g('warm-geo'),g('warm-tex')) if x is not None) if (g('warm-geo') or g('warm-tex')) else None; end=max(x for x in (g('shapes-gone'),g('warm-refl')) if x is not None) if (g('shapes-gone') or g('warm-refl')) else None
    print('%-8s %s %-8s %-8s %5.2f | %s %s %s %s %s %s   %s / pressed %.2f'%(r['run'],r['v'],r['h'],r['was'],r['door'],d(s,T[1]),d(T[1],T[2]),d(T[2],T[4]),d(T[4],snd0),d(snd0,end),d(end,g('walls')),d(g('walls'),g('nearly')),r['press']))
