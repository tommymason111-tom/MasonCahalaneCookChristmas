S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/t/gloss; python3 -I - <<P
import subprocess,json
L=subprocess.run(['git','diff','--name-only','c1aa14e02','--','js'],capture_output=True,text=True,cwd='$S/t/gloss').stdout.split()
B={}
for f in L:
    r=subprocess.run(['git','show','c1aa14e02:'+f],capture_output=True,text=True,cwd='$S/t/gloss')
    if r.returncode==0: B[f]=r.stdout
json.dump(B,open('$S/thg/gl_base.json','w')); print(list(B), sum(map(len,B.values())))
P
