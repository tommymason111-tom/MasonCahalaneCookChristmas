import re,glob,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/hq_h'
for G in sys.argv[1:]:
    tot={}
    for f in sorted(glob.glob(S+G+'_*.txt')):
        t=open(f).read(); n=f.split('_')[-1][:-4]
        for m in re.finditer(r'HOP (\w+) T(\d) (\d+)Hz: runs (\d+), ([\d.]+) min, ([\d.]+) km \| over 5 cm (\d+), 15 cm (\d+), 30 cm (\d+), 1 m (\d+), biggest ([\d.]+).*?own measure ([\d.]+).*?longest to get out ([\d.]+) s.*?over 2 s (\d+).*?longest ([\d.]+), no good (\d+)\), lifted out (\d+)(?: \| you against the car, most in a picture ([\d.]+))?.*?scraping at (\S+) m/s \| knocks (\d+) fell (\d+) \| most probes (\d+), mean ms ([\d.]+), over 1 ms (\d+), over 3 (\d+)',t):
            k,T=m[1],m[2]; print(G,n,k,'min',m[5],'>5:',m[7],m[8],m[9],m[10],'big',m[11],'in',m[12],'out',m[13],'slow',m[14],'back',m[15],m[16],'lift',m[17],'rig',m[18],'spd',m[19],'kn',m[20],m[21],'pr',m[22],'ms',m[23],m[25])
            q=tot.setdefault((k,T),[0,0,0,0,0,0,0,0]); q[0]+=float(m[5]); 
            for i in range(4): q[1+i]+=int(m[7+i])
            q[5]=max(q[5],float(m[11])); q[6]+=int(m[20]); q[7]+=int(m[21])
        for l in t.splitlines():
            if re.search('trap|PROBLEM|rror',l) and not re.search(r'from -?8[78]\.',l) : print('   ',l[:210])
    for k,v in tot.items(): print('SUM',G,k,[round(e,3) for e in v])
