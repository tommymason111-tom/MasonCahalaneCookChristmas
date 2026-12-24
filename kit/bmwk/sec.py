import re,sys,glob,os
S=sys.argv[1]
for P in sys.argv[2:]:
    for f in sorted(glob.glob(f'{S}/bmwk/r_{P}_*.log')):
        t=open(f).read(); out=[]
        for m in re.finditer(r'visit (\d+): ready at (\d+) ms.*?longest step (\d+) ms, over 60: (\d+)(.*)',t): out.append(f'v{m[1]} ready {m[2]} step {m[3]} n60 {m[4]}')
        last=[re.findall(r'(\w+) (-?[\d.]+)',l) for l in re.findall(r'came in, after the press: (.*)',t)]
        print(os.path.basename(f)[2:-4],' | '.join(out),'| last in',[(x[-1][1],len(x)) for x in last])
