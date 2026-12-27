# an.py FILE.bin over n [only]: the catches, one line each, the wrappers left out
import subprocess,sys,re
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
f,over,n=sys.argv[1:4]; only=sys.argv[4] if len(sys.argv)>4 else ''
L=subprocess.run(['node',S+'/thg/cs_an.js',f,over,n,only],capture_output=True,text=True).stdout.split('\n')
skip=re.compile(r'onDeviceFrame|WebGLRenderer.render |renderer.render |R.render|render look|renderScene|renderObjects?|get depth|matrixWorldNeeds')
i=0
while i<len(L):
    m=re.match(r'  (\S.*) #(\d+) \+(\d+): ([\d.]+) over the usual ([\d.]+)',L[i])
    if m and i+1<len(L):
        a=[x for x in L[i+1].strip().split(' | ') if not skip.search(x)][:8]
        print(f"{m[1]} #{m[2]} +{m[3]}: +{m[4]} on {m[5]}  "+' | '.join(a)); print('      '+L[i+2].strip()[:300] if len(sys.argv)>5 else '',end='\n' if len(sys.argv)>5 else ''); i+=3
    else: print(L[i][:1800]); i+=1
