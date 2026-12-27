import re
T='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/js/'
def ed(p,L):
    s=open(T+p,encoding='utf8').read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:160]); s=s.replace(a,b)
    open(T+p,'w',encoding='utf8').write(s)
s=open(T+'xmas/hero/hero.js',encoding='utf8').read()
i=s.index("    this.turn = async (mb = 0.25) => {"); j=s.index("    // (and in the middle of a long job: on with it")
new="""    this.turn = () => new Promise((done, no) => { const U = this.ups, out = () => { const i = U.indexOf(out); if (i >= 0) U.splice(i, 1); done(); }; U.push(out); picture().then(out, no); });
    // (AND NOT A PICTURE EACH FOR EVERY LITTLE THING: there are hundreds of those, and most are over in no time. room(mb): straight on if there's still room in this one, by the clock and by how much it's been given to send; otherwise the next.
    //  mb: about how many megabytes the bit after it is. Not for anything that has to have been drawn once: that's turn())
    this.room = async (mb = 0.25) => { const s = this.soon; if (at === this.pn && performance.now() - t0 < (s ? 2 : 1) && sent + mb <= (this.hurry ? 4 : s ? 2 : 1)) { sent += mb; return; }
      await this.turn(); if (at !== this.pn) { at = this.pn; t0 = performance.now(); sent = 0; } sent += mb; };
    this.wanted.turn = this.turn; this.wanted.room = this.room; const strip = this.strip = () => this.room(1);
"""
s=s[:i]+new+s[j:]
s=s.replace("const strip = this.strip = () => this.room(1);","this.strip = () => this.room(1);")
a="R.initTexture(t); await this.turn(); if (this.dead) return; }"
assert s.count(a)==1; s=s.replace(a,"R.initTexture(t); await this.room(); if (this.dead) return; }")
a="if (performance.now() - had < 3) return undefined; await this.turn();"; assert s.count(a)==1
open(T+'xmas/hero/hero.js','w',encoding='utf8').write(s)
ed('early.js',[
 ("first.turn: what it waits for the next picture with, if not pace.js's)","first.turn: what it waits for the next picture with, if not pace.js's; first.room(mb): the same, but it may carry straight on if there's room in this one)"),
 ("  if (!G) return false; const { renderer, camera, scene } = G, picture = first.turn || turn;","  if (!G) return false; const { renderer, camera, scene } = G, picture = first.room || first.turn || turn;"),
 ("const { renderer, scene } = G, picture = first.turn || turn;","const { renderer, scene } = G, picture = first.turn || turn, room = first.room || picture, strip = first.room ? () => first.room(1) : picture;"),
 ("if (!await picInStrips(renderer, t, picture, () => 1, 5e5) && !await packedInStrips(renderer, t, picture)) renderer.initTexture(t); await picture(); }","if (!await picInStrips(renderer, t, strip, () => 1, 5e5) && !await packedInStrips(renderer, t, strip)) renderer.initTexture(t); await room(); }"),
 ("""  for (const [g, m] of L) { if (!on() || !G || G.scene !== scene) return; const b = new THREE.BufferGeometry(), q = new THREE.Mesh(b, m); b.attributes = g.attributes; b.index = g.index; b.boundingSphere = g.boundingSphere || new THREE.Sphere(); b.setDrawRange(0, 0);
    q.name = 'getting ready'; q.userData.live = true; q.frustumCulled = q.matrixAutoUpdate = false; q.raycast = () => {}; scene.add(q); try { await picture(); } finally { q.removeFromParent(); b.attributes = {}; b.index = null; b.dispose(); } }""",
  """  // (the little ones a few to a picture, up to half a megabyte of them: there can be dozens)
  const all = [...L], big = (g) => { let n = g.index ? g.index.array.byteLength : 0; for (const k in g.attributes) { const a = g.attributes[k]; n += ((a.data ? a.data.array : a.array) || all).byteLength || 0; } return n; };
  while (all.length) { if (!on() || !G || G.scene !== scene) return; const now = []; let n = 0; do { const [g, m] = all.shift(), b = new THREE.BufferGeometry(), q = new THREE.Mesh(b, m); n += big(g); b.attributes = g.attributes; b.index = g.index; b.boundingSphere = g.boundingSphere || new THREE.Sphere(); b.setDrawRange(0, 0);
    q.name = 'getting ready'; q.userData.live = true; q.frustumCulled = q.matrixAutoUpdate = false; q.raycast = () => {}; scene.add(q); now.push(q); } while (all.length && now.length < 5 && n + big(all[0][0]) < 524288);
    try { await picture(); } finally { for (const q of now) { const b = q.geometry; q.removeFromParent(); b.attributes = {}; b.index = null; b.dispose(); } } }"""),
])
for f in ['snow.js','snow_hat.js','suit.js','tinsel.js']:
    p=T+'xmas/hero/'+f; s=open(p,encoding='utf8').read(); n=len(re.findall(r'await (this\.)?H\.turn\(\)',s)); s=re.sub(r'await ((?:this\.)?H)\.turn\(\)',r'await \1.room()',s); open(p,'w',encoding='utf8').write(s); print(f,n)
