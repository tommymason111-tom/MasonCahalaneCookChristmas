import sys,re,difflib
s=open(sys.argv[1]).read()
for m in re.finditer(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",s,re.S):
    a,b=m.group(1),m.group(2); la,lb=a.split('\n'),b.split('\n')
    print('--- at line',s[:m.start()].count('\n')+1, len(la),len(lb))
    if len(la)!=len(lb): print('OURS',a[:900],'\nTHEIRS',b[:900]); continue
    for x,y in zip(la,lb):
        if x==y: continue
        X=re.findall(r"\W|\w+",x);Y=re.findall(r"\W|\w+",y); sm=difflib.SequenceMatcher(None,X,Y,autojunk=False)
        for t,i,j,k,l in sm.get_opcodes():
            if t!='equal': print('  ',t,'| ours:',''.join(X[max(0,i-6):j+3])[:400],'\n        | theirs:',''.join(Y[max(0,k-6):l+3])[:400])
