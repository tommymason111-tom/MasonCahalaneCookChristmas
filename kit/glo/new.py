import re,sys
p=sys.argv[1]; s=open(p).read()
a=s.index("// THE GLOW ON WHAT NAN WANTS"); b=s.index("import * as THREE")
s=s[:a]+"""// THE OUTLINE ON WHAT NAN WANTS (feednan.js), and only on that: nothing else in the house shines while she's hangry.
//   - the thing itself: a crisp gold line all the way round its shape (a touch thicker the further off you are, so it can be seen
//     from across the room), a soft gold edge just outside that, and its own edges just lit. Nothing round it, over it or in front
//     of it: in a fridge full of things it's plain which one it is
//   - the cupboard, drawer, fridge or shed it's shut away in: a thin gold line round the door
// Gold that's painted over what's behind it (not only added to it), so it shows on a white worktop in the sun as well as in a
// dark room. Nothing's lit by it and nothing changes its shader: a few small draws, made with the house and kept for the game.
"""+s[b:]
s=re.sub(r"// put in the picture where it is, but as if.*?\nconst NEARER.*?\n","",s,flags=re.S)
# meshes
a=s.index("    const box = new THREE.BoxGeometry"); b=s.index("    // a door to open: the frame round it")
s=s[:a]+"""    const box = new THREE.BoxGeometry(0.1, 0.1, 0.1), quad = new THREE.PlaneGeometry(1, 1); this.box = box;
    // its own shape a little bigger, seen from behind (so only the edge shows). at: how much bigger, at least and at most, for each metre you're off it
    const BIGGER = (per, least, most) => `${STRENGTH} mat3 mi = mat3(modelViewMatrix) * mat3(instanceMatrix); vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(transformed, 1.0);
      vec3 d1 = mi * normal, d2 = mi * (transformed - uC); d1 /= max(length(d1), 1e-5); d2 /= max(length(d2), 1e-5); vec3 d3 = d1 * 0.5 + d2 * 0.62; float w = clamp(-mvPosition.z * ${per}, ${least}, ${most}) * (0.4 + 0.6 * vK) * step(0.02, vK);
      vP = vec2(abs(dot(d1, normalize(mvPosition.xyz))), 0.0); mvPosition.xyz += d3 / max(length(d3), 0.3) * w; gl_Position = projectionMatrix * mvPosition;`;
    // the line
    const rim = mat({ side: THREE.BackSide }, 'rim', '', BIGGER('0.0036', '0.0026', '0.018'), '', 'diffuseColor.rgb = mix(vec3(0.80, 0.42, 0.03), mix(vec3(1.0, 0.60, 0.05), vec3(1.0, 0.72, 0.16), uBeat), vK);');
    // the soft edge outside it: gone by its own outer edge
    const soft = mat({ side: THREE.BackSide, transparent: true }, 'soft', '', BIGGER('0.0105', '0.009', '0.05'), '', 'diffuseColor = vec4(vec3(1.0, 0.66, 0.12), (0.06 + 0.40 * smoothstep(0.05, 0.75, vP.x)) * (0.8 + 0.2 * uBeat) * vK);');
    // its own edges, just lit
    const lit = mat({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, 'lit', 'varying vec3 vN2; varying vec3 vV2;', `${STRENGTH} mat3 mi = mat3(modelViewMatrix) * mat3(instanceMatrix);
      #include <project_vertex>
      vN2 = mi * normal; vV2 = -mvPosition.xyz; vP = vec2(0.0);`, 'varying vec3 vN2; varying vec3 vV2;', 'float fr = 1.0 - abs(dot(normalize(vN2), normalize(vV2))); diffuseColor = vec4(1.0, 0.76, 0.26, 0.55 * fr * fr * fr * (0.75 + 0.25 * uBeat) * vK);');
    this.rimN = many(box, rim, 1); this.rimF = many(box, rim, 1); this.softN = many(box, soft, 4); this.softF = many(box, soft, 4); this.litN = many(box, lit, 5); this.litF = many(box, lit, 5);
"""+s[b:]
s=s.replace("float ln = 0.011;","float ln = 0.007;").replace("smoothstep(ln, ln + 0.006, abs(sd))","smoothstep(ln, ln + 0.005, abs(sd))")
s=s.replace("float outg = sd > 0.0 ? pow(clamp(1.0 - sd / uE, 0.0, 1.0), 2.2) * 0.8 : exp(sd * 16.0) * 0.55; float sw = fract(uT * 0.22) * 1.6 - 0.3, at = (p.x / uSz.x + p.y / uSz.y) * 0.5 + 0.5; float swp = exp(-pow((at - sw) * 7.0, 2.0)) * 0.30 * step(sd, 0.0);","float outg = sd > 0.0 ? pow(clamp(1.0 - sd / uE, 0.0, 1.0), 2.4) * 0.42 : exp(sd * 38.0) * 0.30;")
s=s.replace("float a = max(line * 0.98, outg * (0.82 + 0.18 * uBeat) + (sd < 0.0 ? (0.16 + 0.05 * uBeat + swp) * uFill : 0.0)); diffuseColor = vec4(mix(vec3(1.0, 0.56, 0.03), vec3(1.0, 0.82, 0.32), max(line, swp)), clamp(a, 0.0, 1.0) * opacity);","float a = max(line * 0.95, outg * (0.8 + 0.2 * uBeat)) * (0.55 + 0.45 * uFill); diffuseColor = vec4(mix(vec3(1.0, 0.60, 0.06), vec3(1.0, 0.74, 0.20), line), clamp(a, 0.0, 1.0) * opacity);")
s=s.replace("    // a door to open: the frame round it, its light, and a slow sweep of light across it","    // a door to open: a thin line round it")
s=s.replace("this.all = [this.rimN, this.rimF, this.litN, this.litF, this.halo, this.shaft]","this.all = [this.rimN, this.rimF, this.softN, this.softF, this.litN, this.litF]")
a=s.index("  // list: every one of what she wants"); b=s.index("  // e: what's to be opened")
s=s[:a]+"""  // list: every one of what she wants that's lying about. main: the one the lights go to. eye: where you're looking from
  // (the main one has the lot. Any others: a thinner line, and none at all beside it or shut away, so only one ever stands out)
  update(dt, list, main, eye) {
    this.t += dt; U.uT.value = this.t; U.uBeat.value = 0.5 + 0.5 * Math.sin(this.t * 2.2);
    let nN = 0, nF = 0; const F = this.fade; for (const [it, f] of F) if (f.seen !== this.t0) F.delete(it); this.t0 = this.t;
    for (let i = 0; i < list.length && i < MAX; i++) { const it = list[i], o = it.obj; if (it.dead || !o.parent || !o.visible) continue; let f = F.get(it); if (!f) F.set(it, f = { k: 0, s: 0, seen: 0 }); f.seen = this.t; const big = it === main, up = Math.min(1, dt * 6);
      f.k += ((big ? 1 : it.nhShelf || (main && main.pos.distanceTo(it.pos) < 0.9) ? 0 : 0.3) - f.k) * up; f.s += ((big ? 1 : 0) - f.s) * up; if (f.k < 0.03) continue;
      const c = o.children[0]; if (!c) continue; o.updateWorldMatrix(true, false); _p.setFromMatrixPosition(o.matrixWorld); const d = _p.distanceTo(eye); let m = c, near = false; if (c.isLOD) { near = d < HI_NEAR; m = c.levels[near ? 0 : c.levels.length - 1].object; } if (!m.isMesh || !m.geometry || !m.geometry.attributes.normal) continue;
      m.updateWorldMatrix(true, false); const rim = near ? this.rimN : this.rimF, soft = near ? this.softN : this.softF, lit = near ? this.litN : this.litF;
      if (rim.geometry !== m.geometry) { if (near ? nN : nF) continue; rim.geometry = soft.geometry = lit.geometry = m.geometry; } if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); if (big) U.uC.value.copy(m.geometry.boundingSphere.center);
      const n = near ? nN++ : nF++; for (const im of [rim, soft, lit]) { im.setMatrixAt(n, m.matrixWorld); im.setColorAt(n, _col.setRGB(im === rim ? f.k : f.s, 1, 1)); } }
    for (const im of this.all) { const n = im === this.rimN || im === this.softN || im === this.litN ? nN : nF; im.count = n; im.visible = n > 0; if (n) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; } }
  }
"""+s[b:]
s=s.replace("E = clamp(0.05 + d * 0.022, 0.07, 0.24);","E = clamp(0.02 + d * 0.008, 0.03, 0.07);")
s=s.replace("for (const o of [this.rimN, this.rimF, this.litN, this.litF]) o.geometry = this.box;","for (const o of this.all) o.geometry = this.box;")
s=s.replace(", _q = new THREE.Quaternion(), _s = new THREE.Vector3()","")
open(p,'w').write(s)
