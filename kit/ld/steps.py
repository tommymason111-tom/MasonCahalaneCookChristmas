import re,glob,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/'
for f in sorted(glob.glob(S+f'pr_{sys.argv[1]}_{sys.argv[2]}_*.txt')):
    t=open(f,errors='ignore').read(); print(f.split('/')[-1], 'back' if re.search('^exit',t,re.M) else 'not back')
    for m in re.finditer(r'(OLD|NEW) (\S+): button.*?last card at (\d+); IN (\d+) ms(.*?)(?=(?:OLD|NEW) \S+: button|$)',t,re.S):
        k=[(a,int(b)) for a,b in re.findall(r'([\w-]+) (-?\d+)',re.search(r'marks: (.*)',m[5])[1])]; g=int(m[3]); o=[]; keep=['hall-made','level','atlas','photos','light','warmup','warm-tex','warm-geo','made','family','all-in','left-done','sent','nearly','rehearsed']
        for a,b in k:
            if a in keep: o.append(f'{a} {b-g}')
        lp=re.search(r'lights: (\d+) pictures, gap middle (\d+)',m[5]); fr=re.search(r'AFTER THE LAST: \d+ ms, fair (\d+) \(ran (\d+).*?graphics ran (\d+)',m[5]); print(' ',m[1],m[4],'fair/ran/graphics',fr and fr.groups(),'pics',lp.groups(),'|',', '.join(o))
