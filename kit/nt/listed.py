import json,re,subprocess,sys
rev=sys.argv[1]; g=lambda p: subprocess.run(['git','show',f'{rev}:{p}'],capture_output=True,text=True).stdout
have=set(subprocess.run(['git','ls-tree','-r','--name-only',rev],capture_output=True,text=True).stdout.split('\n'))
h=g('index.html'); L=set(re.findall(r'"\./([^"?]+)\?v=',h)); print(rev,'listed in index.html',len(L),'not in the repo:',sorted(L-have))
v=json.loads(g('version.json')); print({k:(len(x) if hasattr(x,'__len__') and not isinstance(x,str) else x) for k,x in v.items()}); A=set(v.get('assets',{})); print('listed in version.json, not in the repo:',sorted(A-have)[:20],len(A-have))
