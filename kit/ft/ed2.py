def E(p,L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
    open(p,'w').write(s)
E('js/xmas/hero/folk_bits.js',[
 ("K.part[b] = i; } }); }\n","K.part[b] = i; } }); if (b % 12 === 11) { await step(); if (!on()) return; } }\n"),
 ("if (i % 7000 === 6999) { await picture(); if (!on()) return; }","if (i % 800 === 799) { await step(); if (!on()) return; }"),
 ("if (i % 45000 === 44997) { await picture(); if (!on()) return; }","if (i % 6000 === 5997) { await step(); if (!on()) return; }"),
])
s=open('js/xmas/hero/folk_bits.js').read(); import re
m=re.search(r"import \{([^}]*)\} from '../../pace.js';",s); names=[x.strip() for x in m.group(1).split(',')]
if 'step' not in names: s=s.replace(m.group(0),"import { "+', '.join(names+['step'])+" } from '../../pace.js';"); open('js/xmas/hero/folk_bits.js','w').write(s)
E('js/xmas/npc.js',[
 ("R = new Uint8Array(a.count); for (let i = 0; i < a.count; i++) { R[i] = Math.round(a.getW(i) * 8); a.setW(i, 0); } }",
  "const n = a.count, A = a.array; R = new Uint8Array(n); if (A instanceof Uint8Array && a.normalized && !a.isInterleavedBufferAttribute) for (let i = 0, o = 3; i < n; i++, o += a.itemSize) { R[i] = Math.round(A[o] / 255 * 8); A[o] = 0; } else for (let i = 0; i < n; i++) { R[i] = Math.round(a.getW(i) * 8); a.setW(i, 0); } }"),
])
