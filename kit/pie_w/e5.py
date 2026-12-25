import re
P='js/xmas/extras/mincepie_shapes.js'; s=open(P).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
a=s.index("export function lost() {\n"); body=s[a:]
L=body.split('\n')
# L[0]=export, L[1]= const m..., then blocks
out=["// (one at a time: LOST is a list of what to call for each, in turn, a picture between them. All ten in one go was a stutter a few seconds after you'd arrived)",
"let cloth = null; const one = (L) => new THREE.Mesh(mergeGeometries(L), cloth || (cloth = new THREE.MeshLambertMaterial({ vertexColors: true })));",
"const known = (id, r) => () => { const b = things.has(id) && things.build(id); return b && [b, r]; };",
"export const LOST = ["]
import sys
for ln in L[2:]:
    t=ln.strip()
    if t.startswith('{ '):
        m=re.match(r"\{ (.*) \}(\s*// ?.*)?$",t) or re.match(r"\{ (.*) \}(\s+//.*)?$",t)
        inner=m.group(1); cm=(m.group(2) or '').strip()
        inner=re.sub(r"^out\.push\(\[(.*)\]\);$",r"return [\1];",inner)
        inner=re.sub(r"out\.push\(\[(.*)\]\);$",r"return [\1];",inner)
        out.append(f"  () => {{ {inner} }},"+('      '+cm if cm else ''))
    elif t.startswith('out.push([one([fluff'):
        for q in ('0.011, 1)]), 0.015','0.008, 2)]), 0.012','0.013, 3)]), 0.018'):
            out.append(f"  () => [one([fluff({q}],")
    elif t.startswith('for (const id of'):
        out.append("  known('qstreet', 0.028), known('xd-die', 0.016),")
out.append("];")
s=s[:a]+'\n'.join(out)+'\n'
open(P,'w').write(s)
