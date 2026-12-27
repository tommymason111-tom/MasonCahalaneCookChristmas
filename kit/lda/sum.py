import re,sys,glob,os
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
for lab in sys.argv[1:]:
    p=lab if os.path.exists(lab) else S+f'/ld/{lab}.txt'
    try: t=open(p,errors='replace').read()
    except Exception as e: print(lab,'none'); continue
    print('==',lab, '(empty)' if not t.strip() else '')
    for l in t.split('\n'):
        l=re.sub(r'^\S+ \d+s\s+','',l).strip()
        m=re.match(r'(OLD|NEW) (\S+): button at (\S+) s, IN (\S+) ms after',l)
        if m: print('  ',m.group(1),m.group(2),'button',m.group(3),'s  in',m.group(4),'ms'); continue
        m=re.match(r"(choosing|lights|house): (\d+) pictures. PAGE'S TIME a picture: middle (\S+) 1in20 (\S+) worst (\S+); over 5 ms: (\d+), over 10: (\d+), over 25: (\d+)\..*gap middle (\d+) worst (\d+)",l)
        if m: print('      %-8s n%5s  mid %5s  1in20 %6s  worst %6s  >10ms %4s  >25ms %3s   gap mid %s worst %s'%m.group(1,2,3,4,5,7,8,9,10)); continue
        m=re.match(r'PICTURES SENT: (\S+) MB, worst (\S+) .*?biggest piece (\S+),.*SHAPES: (\S+) MB, worst (\S+), biggest piece (\S+)\. SHADERS begun: (\d+)',l)
        if m: print('               tex %s MB worst %s piece %s; buf %s worst %s piece %s; shaders %s'%m.groups()); continue
        if l.startswith('ERR') or 'FAILED' in l or 'stuck' in l or 'TIMED' in l.upper()[:200] and 'gap' not in l: print('   !!',l[:300])
