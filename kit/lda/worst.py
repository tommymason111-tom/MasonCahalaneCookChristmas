import re,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/'
SK=re.compile(r'^(onAnimationFrame|tick|frame|renderer\.render|R\.render|render|WebGLRenderer\.render|renderObjects?|renderScene|work|Q\.jobs|)@')
ver=sys.argv[1]; n=int(sys.argv[2])
for lab in sys.argv[3:]:
    p=lab if '/' in lab else S+lab+'.txt'; cur=''; k=0; print('==',lab)
    for l in open(p,errors='replace'):
        m=re.search(r'(OLD|NEW) (\S+): button',l)
        if m: cur=m[1]; k=0; print(' ',m[1],m[2]); continue
        m=re.search(r'([\d.]+) ms \(rubbish ([\d.]+)\) (\w+) at (\d+) in (\S+): sent ([\d.]+)\+([\d.]+) MB, (\d+) shaders, asked (\S+) ms \| (.*)',l)
        if m and (ver=='ALL' or cur==ver) and k<n:
            k+=1; fs=[f for f in m[10].split(' | ') if not SK.match(f.split(' ',1)[1].strip())][:6]
            print('   ',m[1],'gc',m[2],m[3][:4],m[4],m[5],'tex',m[6],'buf',m[7],'sh',m[8],'|',' | '.join(x.replace('three.module.js','3').replace('.js','') for x in fs))
