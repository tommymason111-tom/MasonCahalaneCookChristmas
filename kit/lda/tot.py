import re,sys,statistics as st
# tot.py files…: t_hallway or t_lane jobs totalled, each place, old and new: middles over the visits
R={}
for f in sys.argv[1:]:
    t=open(f,errors='ignore').read(); lane='t_lane' if 'AFTER THE LAST' in t else 'hall'
    if not re.search(r'^exit',t,re.M): continue
    for m in re.finditer(r'(OLD|NEW) \w+:(\w+):\w+: button.*?IN (\d+) ms(.*?)(?=(?:OLD|NEW) \S+: button|$)',t,re.S):
        d={'in':int(m[3])}; b=m[4]
        a=re.search(r'AFTER THE LAST: \d+ ms, fair (\d+)',b)
        if a: d['fair']=int(a[1])
        for n in ('choosing','lights'):
            x=re.search(n+r": (\d+) pictures. PAGE'S TIME a picture: middle (\S+) 1in20 (\S+) worst (\S+);.*?gap middle (\d+) worst (\d+)",b)
            if x: d.update({n+' ms mid':float(x[2]),n+' 1in20':float(x[3]),n+' worst':float(x[4]),n+' gap worst':int(x[6]),n+' pictures':int(x[1])})
            x=re.search(n+r': \d+ pictures, gap middle (\d+) 1in20 (\d+) worst (\d+), over 50: (\d+) over 100: (\d+)',b)
            if x: d.update({n+' gap mid':int(x[1]),n+' gap 1in20':int(x[2]),n+' gap worst':int(x[3]),n+' over 50':int(x[4]),n+' over 100':int(x[5])})
        R.setdefault((lane,m[2]),{}).setdefault(m[1],[]).append(d)
for k,v in sorted(R.items()):
    print('##',*k,'visits old',len(v.get('OLD',[])),'new',len(v.get('NEW',[])))
    for q in (v.get('OLD') or v.get('NEW'))[0]:
        o=[d[q] for d in v.get('OLD',[]) if q in d]; n=[d[q] for d in v.get('NEW',[]) if q in d]
        if o and n: print('   %-20s old %8.1f  new %8.1f    %s | %s'%(q,st.median(o),st.median(n),[round(x) for x in sorted(o)],[round(x) for x in sorted(n)]))
