# brief.py FILE [n names] [max slow pictures per part]: the numbers, and each slow picture's own biggest pieces, without the everyday ones
import sys,re
f=sys.argv[1]; n=int(sys.argv[2]) if len(sys.argv)>2 else 9; mx=int(sys.argv[3]) if len(sys.argv)>3 else 99
dull=re.compile(r'render look|renderBufferDirect|renderObject|setProgram|updateCast|update character|setValue|projectObject|WebGLShadowMap|updateMatrixWorld|^\s*[\d.]+\s*$|update xmas/npc|bindVertexArray|setup 3|upload 3|room\.update|frame |tick')
k=0
for l in open(f,errors='replace'):
    l=re.sub(r'https?://\S*?/(js|npm)/','',l.rstrip('\n')); l=re.sub(r'three@[\d.]+/build/three\.module(\.min)?\.js','3',l)
    if 'with what it calls:' in l:
        if k<=mx: print('     ', ' | '.join([p.strip() for p in l.split('with what it calls:')[1].split('|') if not dull.search(p)][:n])[:640])
    elif 'by itself' in l: continue
    elif 'SLOW' in l:
        k+=1
        if k<=mx: print(re.sub(r'^\S+ \S+\s+','  ',l)[:230])
    elif 'ms a picture' in l: print('   each:', l.split(':',1)[1][:420])
    else: k=0; print(l[:700])
