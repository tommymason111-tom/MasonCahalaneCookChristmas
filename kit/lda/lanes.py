import re,sys
for f in sys.argv[1:]:
    t=open(f,errors='ignore').read(); print('==',f.split('/')[-1], 'exit' if re.search(r'^exit',t,re.M) else 'not back')
    for m in re.finditer(r'(OLD|NEW) (\S+): button.*?IN (\d+) ms.*?, (\d+) there(.*?)(?=(?:OLD|NEW) \S+: button|$)',t,re.S):
        b=m[5]; a=re.search(r'AFTER THE LAST: \d+ ms, fair (\d+)',b)
        L=[f"{n} {x[1]}/{x[2]}/{x[3]} >50:{x[4]} >100:{x[5]}" for n in ('choosing','lights','house') if (x:=re.search(n+r': \d+ pictures, gap middle (\d+) 1in20 (\d+) worst (\d+), over 50: (\d+) over 100: (\d+)',b))]
        print('  ',m[1],m[2].split(':')[1],'in',m[3],'fair',a and a[1],'|',' | '.join(L))
