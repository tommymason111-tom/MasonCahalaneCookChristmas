import re
T='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/js/xmas/hero/'
R=re.compile(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> t-first\n',re.S)
def go(f,fn):
    s=open(T+f,encoding='utf8').read(); s,n=R.subn(fn,s); print(f,n); open(T+f,'w',encoding='utf8').write(s)
def one(s,a,b):
    assert s.count(a)==1,(s.count(a),a); return s.replace(a,b)
go('hero.js',lambda m: one(m.group(1),"import { picture, step } from","import { picture } from"))
go('snow_hat.js',lambda m: m.group(1).replace("await H.turn()","await H.room()"))
go('suit.js',lambda m: one(m.group(1),'await H.turn()','await H.room()'))
def look(m):
    s=m.group(2)
    s=one(s,"import { sum } from './suit_work.js';","import { sum, words } from './suit_work.js'; import { numbers } from './shelf.js';")
    s=one(s,"// (worked out off to the side, suit_work.js, and only the once: here it was","// (made beforehand, and only read in: shelf.js. Not there? Worked out off to the side, suit_work.js, and only the once: here it was")
    s=one(s,"sum('lump').then(({ D }) => { LUMP = new Uint8Array(D.buffer); })","Promise.resolve(numbers('snow', 'smoke', () => sum('lump').then(({ D }) => new Uint8Array(D.buffer)), words('lump'))).then(d => { LUMP = d; })")
    return s
go('snow_look.js',look)
s=open(T+'suit_work.js',encoding='utf8').read()
s=one(s,"export const words = () => String(BENCH);","export const words = (kind) => String((here || (here = BENCH()))[kind]);")
open(T+'suit_work.js','w',encoding='utf8').write(s)
