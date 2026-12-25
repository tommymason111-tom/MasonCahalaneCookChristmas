import sys,gzip,struct,json,math,glob; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/decor/tools/decor'); sys.dont_write_bytecode=True
import lie
for f in sorted(glob.glob('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/decor/assets/park/deck_*.tex')):
    d=gzip.open(f).read(); n=struct.unpack('<I',d[:4])[0]; J=json.loads(d[4:4+n]); bad=[]; w=None
    for x,z,W,D,ry,*r in J['solids']:
        c,s=math.cos(ry),math.sin(ry); q=[lie.what(x+a*c+b*s,z-a*s+b*c)[0] for a in(-W/2,0,W/2) for b in(-D/2,0,D/2)]
        if any(k not in lie.GRASS+lie.PAVING for k in q): bad.append((round(x,1),round(z,1),W,D,sorted(set(map(str,q)))))
    print(f[-14:],len(J['solids']),'solids; off the grass and paving:',bad)
