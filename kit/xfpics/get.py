# my own runs' pictures, out of the archives that have already come back
import subprocess,re,sys,io,tarfile,os
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
R=re.search(r"REPO *= *(?:f?)(['\"])(.*?)\1",open(S+'/far/post.py').read())
repo=R.group(2).replace('{S}',S) if R else sys.argv[1]
if not repo.startswith('/'): repo=S+'/'+repo
g=lambda *a: subprocess.run(['git','-C',repo,*a],capture_output=True)
refs=g('for-each-ref','--format=%(refname)','refs/far').stdout.decode().split()
for i in sys.argv[1:]:
    for r in refs:
        z=g('show',f'{r}:out/{i}/files.tgz')
        if z.returncode==0:
            n=0
            with tarfile.open(fileobj=io.BytesIO(z.stdout)) as t:
                for m in t.getmembers():
                    b=os.path.basename(m.name)
                    if m.isfile() and b.startswith('xf_') and b.endswith('.jpg'): open(S+'/xfpics/'+b,'wb').write(t.extractfile(m).read()); n+=1
            print(i,r,n); break
    else: print(i,'not there')
