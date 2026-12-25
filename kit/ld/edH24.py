exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
def one(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
s=load('js/xmas/main.js')
one("  const L = []; o.traverse(x => { const g = x.geometry; if (!g || !g.attributes","  const L = []; seen(o, x => { const g = x.geometry; if (!g || !g.attributes")
KEYS="['map', 'normalMap', 'emissiveMap', 'alphaMap', 'aoMap', 'bumpMap', 'roughnessMap', 'metalnessMap', 'specularMap', 'lightMap', 'envMap', 'matcap', 'gradientMap', 'displacementMap']"
one("async function sendShapes(o, draw, rest) {","""const seen = (o, fn) => { fn(o); for (const c of o.children) if (c.visible) seen(c, fn); };
// (every picture a thing's got on, added to a set)
const KEYS = """+KEYS+""", picsOf = (o, texs) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m) { for (const k of KEYS) if (m[k] && m[k].isTexture) texs.add(m[k]); if (m.uniforms) for (const u in m.uniforms) { const v = m.uniforms[u] && m.uniforms[u].value; if (v && v.isTexture) texs.add(v); } } return texs; };
const sendPic = async (t, rest) => { try { if (!await inStrips(renderer, t, rest) && !await picInStrips(renderer, t, rest, () => 2) && !await packedInStrips(renderer, t, rest)) renderer.initTexture(t); } catch (e) {} };
// (and its pictures: whoever's come in since they were all sent, and what they're carrying, and the last of the little details. One lot went thirteen megabytes at once, the first time it was drawn)
async function sendPics(o, rest) { const texs = new Set(); seen(o, x => picsOf(x, texs)); for (const t of texs) { if (t.isRenderTargetTexture || t.isVideoTexture || !(t.version > 0)) continue; const p = renderer.properties.get(t); if (p.__webglTexture && p.__version === t.version) continue; await sendPic(t, rest); if (W.dead || W.enough) return; if (full()) await rest(); } }
async function sendShapes(o, draw, rest) {""")
one("for (const o of some) { await sendShapes(o, draw, rest);","for (const o of some) { await sendPics(o, rest); if (W.dead || W.enough) return; await sendShapes(o, draw, rest);")
one("try { const texs = new Set(), "+KEYS.join(['KEYS = ',';\n']),"try { const texs = new Set();\n")
i=s.index("    scene.traverse(o => { const ms = o.material ? "); j=s.index("\n",i)
print(s[i:j][:500]); s=s[:i]+"    scene.traverse(o => { picsOf(o, texs); });"+s[j:]
one("try { if (!hid() && !W.early || !(await inStrips(renderer, t, yieldF) || await picInStrips(renderer, t, yieldF, () => 2) || await packedInStrips(renderer, t, yieldF))) renderer.initTexture(t); } catch (e) {}","if (hid() || W.early) await sendPic(t, yieldF); else try { renderer.initTexture(t); } catch (e) {}")
save('js/xmas/main.js',s)
