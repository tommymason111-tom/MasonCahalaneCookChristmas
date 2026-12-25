import sys,os,subprocess,glob,tarfile
root,out=sys.argv[1],sys.argv[2]; libs=None
for b in ('/tmp','/root','/home'):
    r=subprocess.run(['find',b,'-maxdepth','8','-type','d','-name','three-0.170.0','-not','-path','*/proc/*'],capture_output=True,text=True).stdout.split()
    if r: libs=os.path.dirname(r[0]); break
print('[r] libs',libs,flush=True)
p=subprocess.run(['node','tools/ready.mjs',libs],cwd=root,capture_output=True,text=True)
for l in (p.stdout+p.stderr).splitlines()[-60:]: print('[r]',l[:300])
print('[r] exit',p.returncode); os.makedirs(out,exist_ok=True)
with tarfile.open(os.path.join(out,'ready.tar'),'w') as t:
    t.add(os.path.join(root,'assets/ready'),'assets/ready'); t.add(os.path.join(root,'js/ready.js'),'js/ready.js')
