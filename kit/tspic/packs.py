import hashlib,json,os
R='assets/surfaces/'; fp=lambda f: hashlib.sha1(open(R+f,'rb').read()).hexdigest()[:10]
open('js/surfpacks.js','w').write('// (written by tools/stamp.py: the fingerprint of each file in assets/surfaces/)\nexport default ' + json.dumps({f: fp(f) for f in sorted(os.listdir(R))}) + ';\n')
