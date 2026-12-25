def sub(p, L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1, (p, s.count(a), a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('js/xmas/hero/army_foot_moves.js', [
 ("arm(g, L, 2.5 + 0.5 * sin(T * 11), 0.5, 0,", "arm(g, L, 2.5 + 0.5 * sin(T * 11), -0.4, 0.3,"), ("arm(g, R, 2.5 + 0.5 * sin(T * 12 + 2), 0.5, 0,", "arm(g, R, 2.5 + 0.5 * sin(T * 12 + 2), -0.4, 0.3,"),
 ("arm(g, L, 2.7, 0.35 + 0.25 * sin(t * 12), 0, 0.5)", "arm(g, L, 2.7, -0.25 + 0.25 * sin(t * 12), 0, 0.5)"), ("arm(g, R, 2.5 + 0.25 * b, 0.35, 0, 0.5 - 0.3 * b)", "arm(g, R, 2.5 + 0.25 * b, -0.3, 0, 0.5 - 0.3 * b)")])
sub('js/xmas/hero/army_mind.js', [("this.A = A; this.gun = kind !== 'shield';", "this.A = A; this.kind = kind === 'swat' ? 'squad' : kind; this.gun = kind !== 'shield';")])
sub('js/xmas/hero/army_foot.js', [
 ("import { sound } from './army_sound.js'; import './army_foot_moves.js';", "import { sound } from './army_sound.js'; import { shoulders } from './army_foot_moves.js'; import { blobTex } from '../../textures.js';"),
 ("this.pools.push({ s, on: false, p: V(), r: 0, t: 0, a: 0, wait: 0 }); } }", """this.pools.push({ s, on: false, p: V(), r: 0, t: 0, a: 0, wait: 0 }); }
    // (a soft dark patch under every boot, or they look to be stood on nothing: only the nearest two have a shadow off the sun)
    const o = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), FEET), G = new THREE.Group(); o.name = 'army: under their boots'; o.frustumCulled = false; o.userData.live = true; o.raycast = () => {}; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < FEET; i++) o.setMatrixAt(i, _M); G.add(o); this.under = o; if (this.H.ready) await this.H.ready(G); if (this.dead) { this.bare(); return; } o.visible = false; this.H.g.scene.add(o); }
  bare() { const o = this.under; if (!o) return; this.under = null; o.removeFromParent(); o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); o.dispose(); }
  drop() { this.bare(); super.drop(); }
  boots() { const o = this.under; if (!o || !o.parent || o.parent.isGroup) return; const E = o.instanceMatrix.array; let n = 0; for (const f of this.list) { if (!f.alive || f.seat || f.air || f.tipA) continue; for (const l of f.legs) { const i = f.K.at[l.i ? 'footR' : 'footL']; if (n >= FEET || f.slot[i] < 0) continue; const p = f.P[i], y = this.floor(p.x, p.z), k = clamp(1 - (p.y - f.K.sole - y) / 0.28, 0, 1); if (k < 0.05) continue; const s = Math.sin(l.yaw), c = Math.cos(l.yaw), w = 0.34 * k, d = 0.62 * k, q = n++ * 16; E[q] = c * w; E[q + 2] = -s * w; E[q + 8] = s * d; E[q + 10] = c * d; E[q + 12] = p.x + s * 0.05; E[q + 13] = y + 0.012; E[q + 14] = p.z + c * 0.05; } } o.count = n; o.visible = n > 0; if (n) o.instanceMatrix.needsUpdate = true; }"""),
 ("  look(f) {\n", "  look(f) {\n    shoulders(f);\n"),
 ("o.on = false; super.update(dt); if (this.wet)", "o.on = false; super.update(dt); this.boots(); if (this.wet)"),
 ("clear() { for (const o of this.pools) o.on = false; this.wet = 0; super.clear(); }", "clear() { for (const o of this.pools) o.on = false; this.wet = 0; super.clear(); if (this.under) this.under.visible = false; }"),
 ("NEAR = 0.75, SPLATS = 12,", "NEAR = 0.75, SPLATS = 12, FEET = 12,"),
 ("const _Q = new THREE.Quaternion(),", "const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(),")])
