import sys,re
f=sys.argv[1]; n=int(sys.argv[2]); L=open(f).read().split('\n'); skip=re.compile(r'onDeviceFrame|look\.js|stereo\.js|3:(29998|3046|30298|29609|30446|30469)|occlude.js:168|getParameter|dream.js:5')
for i,l in enumerate(L):
    if 'PROCESSOR TIME' in l: print(re.sub(r'^\S+ \S+ ','',l)[:70], '|', L[i+1].strip()[:110])
    if 'longest:' in l:
        k=0; j=i; cur=l.strip().replace('longest: ','')
        while j+1<len(L) and k<n:
            nx=L[j+1]
            if not nx.startswith('      ') and nx[:1]!=' ': break
            if ' ; ' in nx: print('   ',cur[:120]); print('        ', ' ; '.join(p.strip() for p in nx.split(';') if not skip.search(p))[:620]); k+=1
            else: cur=nx.strip()
            j+=1
