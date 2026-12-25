# two runs' tables by function, side by side: old new
import re,sys
def rd(p,which):
    out={}
    for line in open(p,errors='replace'):
        if which=='tot' and 'ms a picture, with what it calls:' in line: t=line.split('with what it calls:',1)[1]
        elif which=='self' and line.strip().startswith('by itself:') and len(line)>1500: t=line.split('by itself:',1)[1]
        else: continue
        for e in t.split(' | '):
            m=re.match(r'\s*([\d.]+) (.*?):?\d*\s*$',e)
            if m: k=re.sub(r':\d+$','',m.group(2)).strip().replace('_old/js/',''); out[k]=out.get(k,0)+float(m.group(1))
    return out
for w in ('tot','self'):
    a,b=rd(sys.argv[1],w),rd(sys.argv[2],w); f=float(sys.argv[3]) if len(sys.argv)>3 else 1; b={k:v*f for k,v in b.items()}; L=sorted(((b.get(k,0)-a.get(k,0),k,a.get(k,0),b.get(k,0)) for k in set(a)|set(b)),reverse=True)
    print('==',w,'dearer'); print('\n'.join(f'{d:+.2f} {k}  {x:.2f} > {y:.2f}' for d,k,x,y in L[:28])); print('-- cheaper'); print('\n'.join(f'{d:+.2f} {k}  {x:.2f} > {y:.2f}' for d,k,x,y in L[-14:]))
