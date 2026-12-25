import re,sys
SK={'family-ahead','warmup','waiting','chosen','menu-done','models-in','hall','hall-made','hall-hands','hall-all','vr-click','vr-session','vr-frame','family','rehearsed','linked'}
for f in sys.argv[1:]:
    t=open(f).read().split('\n'); lab=''
    print('==',f.split('/')[-1])
    for l in t:
        m=re.search(r'(OLD|NEW) .*?last card at (\d+); IN (\d+)',l)
        if m: lab=m.group(1); last=int(m.group(2)); inn=m.group(3)
        if 'marks:' in l:
            d=[x.rsplit(' ',1) for x in l.split('marks:')[1].strip().split(', ')]
            print(' ',lab,'last card',last,'in',inn,'|',' '.join(f'{k}:{v}' for k,v in d if k not in SK and not k.startswith('in-')))
