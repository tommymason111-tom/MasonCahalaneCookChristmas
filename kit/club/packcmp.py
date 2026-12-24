import json,struct,subprocess,hashlib,gzip
R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/club'
T=[t['n'] for t in json.load(open(R+'/tools/park/layers.json'))]; g=lambda r,f:gzip.decompress(subprocess.run(['git','-C',R,'show',r+':assets/park/'+f],capture_output=True).stdout)
for f in ('park.lo.tex','park.hi.tex'):
    A=[g(r,f) for r in ('739f669','HEAD')]; H=[]
    for b in A: n=struct.unpack('<I',b[:4])[0]; H.append((json.loads(b[4:4+n]),4+n))
    for k in 'cn':
        D=H[0][0][k]['depth']; bad=set(); assert [l[:2] for l in H[0][0][k]['levels']]==[l[:2] for l in H[1][0][k]['levels']]
        for a,b in zip(H[0][0][k]['levels'],H[1][0][k]['levels']):
            assert a[3]==b[3]; q=a[3]//D
            for i in range(D):
                if A[0][H[0][1]+a[2]+i*q:H[0][1]+a[2]+(i+1)*q]!=A[1][H[1][1]+b[2]+i*q:H[1][1]+b[2]+(i+1)*q]: bad.add(T[i])
        print(f,k,'layers',D,'sizes',len(H[0][0][k]['levels']),'changed:',sorted(bad))
