import re,sys
for f in sys.argv[1:]:
    t=open(f,errors='ignore').read(); o=[]
    for m in re.finditer(r'(OLD|NEW) \w+:(\w+):\w+: button.*?IN (\d+) ms(.*?)(?=(?:OLD|NEW) \S+: button|$)',t,re.S):
        h=re.search(r'house: .*?own middle ([\d.]+)',m[4]); l=re.search(r'lights: (\d+) pictures, gap middle (\d+)',m[4]); a=re.search(r'AFTER THE LAST: \d+ ms, fair (\d+)',m[4]); o.append(f"{m[1]} in {m[3]} fair {a and a[1]} own {h and h[1]}")
    print(f.split('/')[-1],' | '.join(o))
