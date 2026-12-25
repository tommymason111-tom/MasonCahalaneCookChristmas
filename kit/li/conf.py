import sys,re
for f in sys.argv[1:]:
    t=open(f).read(); print('=====',f)
    for m in re.finditer(r'<<<<<<< [^\n]*\n(.*?)(?:\|\|\|\|\|\|\| [^\n]*\n(.*?))?=======\n(.*?)>>>>>>> [^\n]*\n',t,re.S):
        a,b,c=m[1],m[2],m[3]; print('-- ours',len(a.splitlines()),'lines | theirs',len(c.splitlines()))
        A,C=a.splitlines(),c.splitlines()
        for x in A:
            if x not in C: print('  O',x[:900])
        for x in C:
            if x not in A: print('  T',x[:900])
