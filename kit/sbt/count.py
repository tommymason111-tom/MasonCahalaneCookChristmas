# count.py file [sub=repl ...]: a fragment shader's rough work per dot: sums done on single numbers (scalar GPU, like the headset's), the big functions weighed, texture reads by kind
import sys,re,subprocess,collections,os
B='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sbt/'
R=B+'deb/root/usr/bin/'
def count(src, subs=(), tag='x'):
    t=open(src).read() if os.path.exists(src) else src
    t=re.sub(r'^//.*\n','',t); t=re.sub(r'\baverage\b','average_',t); t=t.replace('#version 300 es','#version 320 es')
    for a,b in subs:
        assert a in t,a; t=t.replace(a,b)
    f=B+f'tmp_{tag}.frag'; open(f,'w').write(t)
    r=subprocess.run([R+'glslangValidator','-G100','--aml','--amb','--quiet','-o',f+'.spv',f],capture_output=True,text=True)
    if r.returncode: raise SystemExit(r.stdout[:600])
    subprocess.run([R+'spirv-opt','-O','--if-conversion','--ccp','-O',f+'.spv','-o',f+'.o'],check=True)
    d=subprocess.run([R+'spirv-dis','--raw-id',f+'.o'],capture_output=True,text=True).stdout
    size={}; n=0; tex=collections.Counter(); br=0; ops=collections.Counter()
    for l in d.split('\n'):
        m=re.match(r'\s*(%\w+) = (\w+)\s*(.*)',l)
        if not m:
            if 'OpBranchConditional' in l: br+=1
            continue
        i,op,a=m.groups(); a=a.split()
        if op in('OpTypeFloat','OpTypeInt','OpTypeBool'): size[i]=1
        elif op=='OpTypeVector': size[i]=int(a[1])
        elif op=='OpTypeMatrix': size[i]=int(a[1])*size.get(a[0],1)
        if op.startswith('OpImageSample'): tex[op.replace('OpImageSample','')]+=1; continue
        s=size.get(a[0],1) if a else 1; w=0
        if op in('OpFAdd','OpFSub','OpFMul','OpFNegate','OpFMod','OpVectorTimesScalar','OpIAdd','OpISub','OpIMul','OpSelect','OpConvertFToS','OpConvertSToF') or op.startswith(('OpFOrd','OpFUnord','OpIEqual','OpSGreater','OpSLess','OpLogical','OpShift','OpBitwise','OpULess','OpUGreater')): w=s
        elif op=='OpFDiv': w=s*2
        elif op=='OpDot': w=5
        elif op in('OpMatrixTimesVector','OpVectorTimesMatrix'): w=s*7
        elif op.startswith('OpDPd') or op=='OpFwidth': w=s
        elif op=='OpExtInst':
            g=a[2]; w={'FMix':3,'FClamp':1,'NClamp':1,'FMax':1,'FMin':1,'FAbs':0.5,'SmoothStep':7,'Normalize':0,'Length':0,'Pow':3,'Exp':2,'Exp2':1,'Log':2,'Log2':1,'Sqrt':1,'InverseSqrt':1,'Cross':3,'Reflect':0,'Fract':1,'Floor':1,'Step':2,'Sin':2,'Cos':2}.get(g,1)*s
            w+={'Normalize':10,'Length':7,'Reflect':13}.get(g,0)
        ops[op]+=w; n+=w
    return round(n),dict(tex),br
if __name__=='__main__':
    print(sys.argv[1].split('/')[-1],count(sys.argv[1],[x.split('=>') for x in sys.argv[2:]]))
