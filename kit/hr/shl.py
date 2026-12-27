import gzip,json,struct,sys,collections
for f in sys.argv[1:]:
    b=gzip.open(f).read(); n=struct.unpack('<I',b[:4])[0]; j=json.loads(b[4:4+n]); c=collections.Counter((r[5] or 0,r[4]) for r in j['s']); print(f[-30:],len(j['s'])); print(sorted(c.items(),key=str))
    w=[]; 
