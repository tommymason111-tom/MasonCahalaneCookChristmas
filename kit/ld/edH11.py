exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
s=load('js/shaderahead.js')
def one(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
one("if (w === 'no') { await rest(100); continue; }","if (w === 'no') { await rest(100); continue; } if (w === 'soon') { await rest(6); continue; }      // (soon: not in this picture of the hallway. steady.js)")
one("import LIST from './shaderlist.js';","import LIST from './shaderlist.js'; import { chipBegun } from './chipload.js';")
one("P.linkProgram.call(gl, p); p.xmKey = o.k;","P.linkProgram.call(gl, p); chipBegun(p); p.xmKey = o.k;")
one("'title' | 'hall' | 'go' | 'in', and 'no' for not now","'title' | 'hall' | 'go' | 'in', 'soon' for not in this picture, and 'no' for not now")
one(": w === 'go' ? 8 : w === 'hall' ? 40 : 250);",": w === 'go' ? 8 : w === 'hall' ? 14 : 250);")
save('js/shaderahead.js',s)
