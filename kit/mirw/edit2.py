R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/mirror/js/'
def go(p,L):
    s=open(R+p).read()
    for a,b in L:
        assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
    open(R+p,'w').write(s)
go('xmas/me.js',[
 ("on = Math.abs(y - f) < 0.35 && own - y < 0.3 ? y : f, a = own - on;","on = own - y < 0.3 && own - y > -1.2 ? y : f, a = own - on; this.deck = Math.abs(on - f) > 0.3 ? on : null;"),
 ("this.floor = (x, z) => (this.real ?","this.floor = (x, z) => (this.deck !== null ? this.deck / this.s : this.real ?"),
 ("this.real = null; this.floor","this.real = this.deck = null; this.floor"),
 ("if (!this.g.renderer || (p.scale || 1) !== 1) K = 0;","if ((p.scale || 1) !== 1) K = 0;"),
])
go('levels/glass_live.js',[
 # everybody's shape sent ahead, one to a picture
 ("await picture(); await picture(); if (this.dead) return; t.visible = false; } this.sending = false; this.root.visible = false; this.ready = true;",
  "await picture(); await picture(); if (this.dead) return; t.visible = false; } this.sending = false; this.root.visible = false; this.ready = true;\n    // (and everybody else's, one at a time in the quiet, or the first look with somebody stood behind you was all of theirs at once)\n    for (const t of this.root.children.slice()) { if (t.userData.of === me || !t.isSkinnedMesh) continue; for (let i = 0; this.on && i < 9000; i++) await picture(); if (this.dead) return; const D = t.userData, G = t.geometry, L = [G]; if (D.rag && D.src === D.rag.mesh && D.rag.qlod && D.rag.qlod.glass) L.push(...D.rag.qlod.glass); for (const g of L) { if (this.on || t.userData.src !== D.src) break; t.geometry = g; for (const r of this.U.mgR.value) r.set(0, 0, -1, -1); this.sending = t.visible = this.root.visible = true; await picture(); this.sending = false; if (this.dead) return; if (!this.on) { t.visible = this.root.visible = false; t.geometry = G; } } await picture(); if (this.dead) return; }"),
 # a suit's lighter copies
 ("  async change() { const me = this.me; me.suit(); const D = me.rag.suited, t = D && this.twin(D.k, me); if (!t || t.userData.ok) return;","  async change() { const me = this.me; me.suit(); const D = me.rag.suited, t = D && this.twin(D.k, me); if (!t) return; if (!D.glass) await this.cut(D); if (t.userData.ok || this.dead || me.rag.suited !== D) return;"),
 ("  // ---------------- the glass ----------------\n","""  // (a suit's the same number of triangles as he is, over his head and hands: lighter copies of those too. Worked out once for each suit)
  async cut(D) {
    const id = D.S.id, C = this.cuts = this.cuts || new Map(), geo = (g, ix) => { const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); for (const k in g.morphAttributes) o.morphAttributes[k] = g.morphAttributes[k]; o.morphTargetsRelative = g.morphTargetsRelative; o.setIndex(new THREE.BufferAttribute(ix, 1)); o.boundingSphere = g.boundingSphere; o.boundingBox = g.boundingBox; o.userData.keep = o.userData.shared = true; return o; };
    let c = C.get(id); if (!c) { const W = await this.simpler([[D.k.geometry, [0.7, 0.4, 0.22]], [D.head, [0.55, 0.3]]]); if (!W || this.dead) return; C.set(id, c = W); } if (this.me.rag.suited !== D) return;
    if (this.worn) { this.worn.forEach(BARE); this.light = (this.light || []).filter(l => l[1] !== this.worn); } D.glass = { k: c[0].map(ix => geo(D.k.geometry, ix)), h: c[1].map(ix => geo(D.head, ix)) }; this.worn = [...D.glass.k, ...D.glass.h]; (this.light = this.light || []).push([{}, this.worn]); this.stale = true; }
  async simpler(L) {
    let W = null; const all = []; try { const u = URL.createObjectURL(new Blob([WORK(import.meta.resolve('meshoptimizer/simplifier'))], { type: 'text/javascript' })); W = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 10000);
      for (const [g, ks] of L) { const A = g.attributes.position, n = A.count, P = new Float32Array(n * 3), I = new Uint32Array(g.index.array); for (let i = 0; i < n; i++) { P[i * 3] = A.getX(i); P[i * 3 + 1] = A.getY(i); P[i * 3 + 2] = A.getZ(i); }
        const out = await new Promise((ok) => { W.onmessage = (e) => ok(e.data); W.onerror = () => ok(null); W.postMessage([P, I, ks], [P.buffer, I.buffer]); }); if (!out || this.dead) return null; all.push(out.map(ix => (n > 65535 ? ix : new Uint16Array(ix)))); await picture(); }
    } catch (e) { console.warn('mirror: a lighter suit', e); return null; } finally { if (W) W.terminate(); } return all; }

  // ---------------- the glass ----------------
"""),
 ("if (!q || s !== r.mesh || r.suited || !q.glass) return g;","if (r && r.suited && r.suited.glass && D.of === this.me) { const L = r.suited.glass, i = this.mine ?? -1; if (s === r.suited.k) return L.k[i + 1] || g; if (s === r.mesh) return (i > 0 || (i === 0 && this.away > 1.8) ? L.h[i] : null) || g; } if (!q || s !== r.mesh || r.suited || !q.glass) return g;"),
 ("  share() { let left = MOSTLY, n = 0; const me = this.me;","  share() { let left = MOSTLY, n = 0; const me = this.me; this.mine = this.away < 1.8 ? (this.list && this.list.length ? 0 : -1) : this.away < 4.5 ? 0 : 1;"),
 ("let NOW = null; onLeave(","const BARE = (g) => { for (const k in g.attributes) delete g.attributes[k]; g.dispose(); };      // (only what's its own goes: the points are somebody else's)\nlet NOW = null; onLeave("),
 ("const off = (g) => { for (const k in g.attributes) delete g.attributes[k]; g.dispose(); }; for","const off = BARE; for"),
])
