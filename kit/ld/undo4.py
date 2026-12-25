import re
src=open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit4.py',encoding='utf8').read()
p='js/xmas/main.js'; s=open(p,encoding='utf8').read()
for a,b in re.findall(r'rep\("""(.*?)""","""(.*?)"""\)',src,re.S):
    assert s.count(b)==1,b[:60]; s=s.replace(b,a)
b="APP_API.ease = () => ease; window.__app = APP_API;"; assert s.count(b)==1; s=s.replace(b,"window.__app = APP_API;")
import re as _r; assert not _r.search(r'(?<![A-Za-z])ease\b(?!\w)', s.replace('ease the',''))or print('left:', _r.findall(r'.{30}(?<![A-Za-z])ease\b.{20}', s)) is None
open(p,'w',encoding='utf8').write(s)
