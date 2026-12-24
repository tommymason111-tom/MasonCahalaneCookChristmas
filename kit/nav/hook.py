import re,sys
p='js/xmas/drive.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("import { topOf } from '../levels/carshape.js';\n","import { topOf } from '../levels/carshape.js';\nimport { SatNav } from './satnav.js';\n")
r("//   YOU CAN'T     hit","//   THE SAT NAV   on the dashboard (satnav.js): the way to Nan's house, or to the clubhouse. Touch it, tap it or click it\n//   YOU CAN'T     hit")
r("if (this.handG) this.handG.visible = by; }","if (this.handG) this.handG.visible = by; if (this.unit) this.unit.visible = by; }")
r("    this.walls = null;\n  }\n  get driving()","    this.walls = null; this.nav = new SatNav(this);\n  }\n  get driving()")
r("p.rig.updateMatrixWorld(true); this.place(xr, true); this.snd.start(); this.door();","p.rig.updateMatrixWorld(true); this.place(xr, true); this.nav.into(car); this.snd.start(); this.door();")
r("this.leave(car); this.snd.stop(); this.door();","this.nav.out(); this.leave(car); this.snd.stop(); this.door();")
r("this.leave(c); this.snd.stop(); this.o.onChange && this.o.onChange(false); }\n","this.nav.out(); this.leave(c); this.snd.stop(); this.o.onChange && this.o.onChange(false); }\n    if (home) this.nav.reset();\n")
r("if (on && !q._horn && !lock) this.horn(); q._horn = on; } }","if (on && !q._horn && !lock && !this.nav.trigger(q)) this.horn(); q._horn = on; } }")
r("this.place(xr); this.snd.set(me.v, Math.max(0, Math.abs(y)));\n","this.place(xr); this.nav.update(dt, xr, lock); this.snd.set(me.v, Math.max(0, Math.abs(y)));\n")
r("  dispose() { try { this.quit(); } catch (e) {} this.dead = true; this.snd.stop();","  dispose() { try { this.quit(); } catch (e) {} this.dead = true; this.snd.stop(); this.nav.dispose();")
open(p,'w').write(s)
p='js/xmas/main.js'; s=open(p).read()
r("    if (!player.flatMode || G.over || (driving && driving.driving)) return;\n    ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);\n    raycaster.setFromCamera(ndc, camera);\n","    if (!player.flatMode || G.over) return;\n    ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);\n    raycaster.setFromCamera(ndc, camera);\n    if (driving && driving.driving) { driving.nav.tap(raycaster.ray); return; }      // (sat in a car: its sat nav)\n")
open(p,'w').write(s)
