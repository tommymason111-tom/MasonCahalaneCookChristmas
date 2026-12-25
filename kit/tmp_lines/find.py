import re,sys
s=open(sys.argv[1],encoding='utf8').read().split('\n')
pat=re.compile(r"tinsel|bauble|cracker|snow|\bparcel|\bpaper|sprout|christmas|xmas|santa|turkey|\bpresents?\b|mince|\btree\b|carol\b|\belf|\belves|reindeer|boxing|new year|\bgift|\bwrap|\bbows?\b|glitter|sparkl|shed(s|ding)?\b|\bfrost|\bice\b|flake|decorat|festive|\bangel|pudding|\bjokes?\b|confetti|\bhats?\b|stocking|\bjumper|fairy|robin|holly|satsuma|toast\b|scarf|goggles|burgundy|sheepskin|cape|leather|fringe|stripe|quilt|tails?\b|tailcoat|\breel|gloves?\b|sleeve",re.I)
skip=set('on wrap unwrap bauble decorated dress dress.car cracker cracked alone bang storm candle melt vanish'.split())
for i,l in enumerate(s,1):
    if i<13 or l.startswith('export const ALSO'): continue
    k=re.match(r"\s*'?([\w.]+)'?:",l); k=k and k.group(1)
    if k in skip: continue
    for m in re.finditer(r'(\w+)?:? ?\[?"((?:[^"\\]|\\.)*)"',l):
        if pat.search(m.group(2)): print(i,k,'|',m.group(2))
