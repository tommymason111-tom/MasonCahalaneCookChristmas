import re,sys
F=sys.argv[1]; cur=None
for l in open(F,errors='replace'):
    if 'HEADSET' in l:
        if cur: print(cur, {k:(round(a,1),round(b)) for k,(a,b) in T.items()}, 'big painted', round(big,1), 'shapes', round(sh,1), 'pieces', n)
        cur=re.search(r'jimmy:\w+',l).group(0)+' '+l.split()[0]+' '+l.split()[1]; T={'press..shapes':[0,0],'after':[0,0]}; big=sh=0; n=0; two=False
    m=re.search(r'went to the chip in (\d\. )?([\w-]+) ([\d.]+) MB in (\d+) ms: (.*)',l)
    if m and cur:
        st=m.group(1) or ''; name=m.group(2)
        if not st.startswith('2'): continue
        k='after' if name in('walls','sent','vr-frame','nearly','rehearsed') else 'press..shapes'
        T[k][0]+=float(m.group(3)); T[k][1]+=int(m.group(4))
        for p in m.group(5).split(' ; '):
            q=re.match(r'([\d.]+) \((\d+)\) (\S+)',p.strip())
            if not q: continue
            n+=int(q.group(2))
            if k=='after': continue
            if q.group(3)=='shapes': sh+=float(q.group(1))
            d=re.match(r'(\d+)x(\d+)$',q.group(3))
            if d and int(d.group(1))*int(d.group(2))>2.5e6 and float(q.group(1))/int(q.group(2))>1.3: big+=float(q.group(1)); print('   ',name,q.group(0))
print(cur, {k:(round(a,1),round(b)) for k,(a,b) in T.items()}, 'big painted', round(big,1), 'shapes', round(sh,1), 'pieces', n)
