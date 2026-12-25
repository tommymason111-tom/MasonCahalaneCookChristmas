import sys,re,os
for k in sys.argv[2:]:
    a,b=sys.argv[1].split(',')
    for p in (a,b):
        f=f'{p}_{k}.txt'
        if not os.path.exists(f) or not os.path.getsize(f): print(f, 'not yet'); continue
        L=open(f).read().split('\n'); print('==',f, '| NOT', sum('NOT ' in l for l in L), 'errors', sum('Error' in l for l in L), '|', next((l[:90] for l in L if 'gave up' in l or 'HALF' in l),''))
        for i,l in enumerate(L):
            if 'PROCESSOR TIME' in l:
                nm=re.sub(r'^\S+ \S+ ','',l).split('PROCESSOR')[0]; g=lambda s: re.sub(r'\s+',' ',s.split(':',1)[1]).replace('middle ','').replace('95th','/').replace('99th','/').replace('most','/ MOST',1)
                print(' ',nm.strip()[:46].ljust(46), g(L[i+1])); print('     side', g(L[i+2]))
                for q in range(i+3,min(i+7,len(L))):
                    if 'longest' in L[q]: print('     ', L[q].strip()[:330])
                    if 'garbage' in L[q]: print('     ', L[q].strip()[:80])
