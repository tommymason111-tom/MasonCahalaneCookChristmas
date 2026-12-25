import re
R=re.compile(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',re.S)
for p in('index.html','version.json'):
    s=open(p).read(); s=R.sub(lambda m:m[1],s); assert '<<<<<<<' not in s; open(p,'w').write(s)
