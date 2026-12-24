# ed.py file <<< python list of (old, new[, n])
import sys
f=sys.argv[1]; s=open(f).read()
for q in eval(sys.stdin.read()):
    n=q[2] if len(q)>2 else 1
    assert s.count(q[0])==n,(q[0][:80],s.count(q[0])); s=s.replace(q[0],q[1])
open(f,'w').write(s)
