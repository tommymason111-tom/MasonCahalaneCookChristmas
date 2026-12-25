# settles the holding against t-hero's player.js: run in the folder, mid-merge
import re
R=re.compile(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',re.S)
p='js/player.js'; s=open(p).read(); M=list(R.finditer(s))
if M:
    assert len(M)==1; o=[t for t in(M[0][1],M[0][2]) if 'flatHandModel.ask(pose)' in t]; assert len(o)==1; s=s[:M[0].start()]+o[0]+s[M[0].end():]
a="const want = f.held ? foodPose(f.held.type) : this.extraPose || POSES.open, pose"
if a in s: s=s.replace(a,"const want = f.held ? foodPose(f.held.type) : this.flatShape || this.extraPose || POSES.open, pose")
assert s.count('this.flatShape || this.extraPose')==1 and s.count('const want = f.held')==1; open(p,'w').write(s)
