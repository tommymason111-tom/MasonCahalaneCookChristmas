P='js/xmas/extras/mincepie.js'; s=open(P).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r("edge, lost, sacking, PLATE, DUST }","edge, LOST, sacking, PLATE, DUST }")
r("import { Hands } from","import { picture } from '../../pace.js';\nimport { early } from '../../early.js';\nimport { Hands } from")
r("const P = this.plate = plate(); P.position","const P = this.plate = plate(); await picture(); P.position")
r("N.rotation.y = at.ry; G.add(P, N);","N.rotation.y = at.ry; G.add(P, N); await picture();")
r("this.lost = lost(); G.add(","this.lost = new THREE.Group(); this.lost.name = 'lost under the sofa'; this.lost.visible = false; G.add(")
r("  get P() { return this.E.g.player; }","""  // what's been lost under there: made when you first come near (or you've eaten it), one to a picture, and what they're drawn with straight after
  async find() {
    const each = this.each = [], on = () => !this.E.dead && !!this.group; for (const f of LOST) { await picture(); if (!on()) return; const q = f(); if (!q) continue; q[0].visible = false; q[0].traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } }); this.lost.add(q[0]); each.push(q); }
    await early(this.lost, [], on); if (on()) this.all = true; }
  get P() { return this.E.g.player; }""")
r("yield* this.place();\n" if "yield* this.place();\n" in s else "yield* this.place(); const each","yield* this.place();\n" if "yield* this.place();\n" in s else "yield* this.place(); while (!this.all) yield; const each")
r("const each = this.lost.userData.each.slice()","const each = this.each.slice()")
r("if (o.name === 'pound') this.coin = { x: q[0], z: q[1] };","if (o.name === 'pound') { this.coin = { x: q[0], z: q[1] }; if (this.phase) this.pound = this.coin; } o.updateMatrixWorld(true);")
r("if (this.scan && !this.phase && this.scan.next().done) this.scan = null;","if (!this.each && roam && (this.phase || this.E.near(this.at.x, this.at.z, 5))) this.find().catch(e => console.warn('lost', e));\n    if (this.scan && (!this.phase || this.phase === 'small') && this.scan.next().done) { this.scan = null; early(this.lost, [], () => !E.dead).catch(() => {}); }")
open(P,'w').write(s)
