import re,sys
for f in sys.argv[1:]:
    s=h=a=0; w={}
    for l in open(f):
        m=re.search(r'seen and shot at (\d+), hit (\d+)',l)
        if not m: continue
        s+=int(m[1]); h+=int(m[2]); b=re.search(r'missed by (\{.*?\})',l)
        if b:
            for k,v in eval(b[1]).items():
                w[k]=w.get(k,0)+v
    print(f.split('/')[-1],s,h,'the one aimed at %.1f%%'%(100*h/s),'one of them %.1f%%'%(100*(h+w.get('another of them',0))/s),w)
