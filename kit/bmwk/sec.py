import re,sys,glob
S=sys.argv[1]
for x in sys.argv[2:]:
    for f in sorted(glob.glob(f'{S}/bmwk/r_{x}_*.log')):
        t=open(f).read(); n=f.split('r_')[-1][:-4]
        for m in re.finditer(r'visit (\d): ready at (\d+) ms.*?in at (\S+) .*?longest step (\d+) ms, over 60: (\d+), longest task (\d+)(.*?)came in, after the press: ([^\n]*)',t,re.S):
            v,rd,ai,ls,o,lt,mid,came=m.groups(); c=came.split(', '); big=[int(k) for k in re.findall(r'(\d+) ms step, sent \d+MB 4096',mid)]
            print(n,'visit',v,'ready',rd,'| longest step',ls,'over 60:',o,'longest task',lt,'| steps with family pictures',big,'| in:',c[0],'...',c[-1],len(c))
