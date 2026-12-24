D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/club/'
def ed(p,L):
    s=open(D+p).read()
    for a,b in L: assert a in s,(p,a[:90]); s=s.replace(a,b)
    open(D+p,'w').write(s)
ed('tools/park/builds_club.py',[
("SKYW = (.07, .48, .82);","SKYW = (.12, .5, .6);"),("'render', (.075, .56, .95))","'render', (.13, .7, 1.0))"),("C_ = (.075, .52, .9); RT","C_ = (.13, .66, .95); RT"),
("(.16, .63, .89)","(.06, .62, .95)"),("t = [(.12, .78, 1.0)] * 4","t = [(.03, .52, .88)] * 4"),("TM = (.21, .52, .13);","TM = (.155, .425, .1);"),
("PAVE = tone('paving', 'dcae88')","PAVE = tone('paving', 'd09970')"),
("for h in range(6 if down else 0):","for h in range(3 if down else 0):"),("rim = mix_(here, worn, .6); inn = mul_(here, .8); kk = [(1.25, None), (1.0, rim), (.8, inn)]","rim = mix_(here, worn, .3); inn = mul_(here, .93); kk = [(1.12, None), (1.0, rim), (.86, inn)]"),("e(i, .8)[","e(i, .86)["),
("(lin('50658f'), lin('b3c4e2'), lin('544a4d'))","(lin('43587c'), lin('a3b6d6'), lin('4d484c'))"),("(lin('bdbec9'), lin('e6e8f0'), lin('98939a'))","(lin('dcdad8'), lin('f4f4f4'), lin('b9b5b6'))"),
("(lin('74635a'), lin('b3a59c'), lin('5a483f'))","(lin('766c67'), lin('b4aca7'), lin('5d5049'))"),("(lin('7b665b'), lin('c0b0a8'), lin('71503f'))","(lin('7c716b'), lin('c0b7b1'), lin('6b584d'))"),
("BK = lin('3a2f2b')","BK = lin('4c474a')"),("W_, C_ = lin('232324'), lin('596166')","W_, C_ = lin('54595a'), lin('75857d')"),("PC = lin('3c4044')","PC = lin('5b6065')"),
])
ed('js/levels/park_builds.js',[("color: 0x18c0ff, emissive: 0x0a6f98, transparent: true, opacity: 0.64","color: 0x0898f0, emissive: 0x064f86, transparent: true, opacity: 0.66"),
("0.03 + 0.05 * max( 0.0, sin( a * 3.1 + 0.6 ) ) + 0.03 * max( 0.0, sin( a * 8.3 + sin( a * 2.0 ) ) ) + 0.006 * sin( a * 47.0 + y * 90.0 );","0.03 + 0.035 * max( 0.0, sin( a * 3.1 + 0.6 ) ) + 0.03 * max( 0.0, sin( a * 9.3 + sin( a * 2.0 ) ) ) + 0.007 * sin( a * 47.0 + y * 90.0 ) + 0.006 * sin( a * 83.0 - y * 60.0 );")])
import re
for p in ('tools/parkmap/make.py','tools/parkmap/far.py'):
    s=open(D+p).read(); assert 't:tarmac:1.9:1.88:1.95' in s; open(D+p,'w').write(s.replace('t:tarmac:1.9:1.88:1.95','t:tarmac:1.2:1.2:1.3'))
