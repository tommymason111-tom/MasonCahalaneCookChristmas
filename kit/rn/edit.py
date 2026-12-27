import sys
R = sys.argv[1] + '/js/xmas/hero/'
def sub(f, pairs):
    p = R + f; s = open(p, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    open(p, 'w', encoding='utf8').write(s)
b = open(R + 'foe_bits.js', encoding='utf8').read()
i0 = b.index("  // against the ground, corner by corner\n"); i1 = b.index("  // a wall in the way: it bounces off it.")
touch = r"""  // against the ground, corner by corner
  // (all in plain numbers, with nothing made to be thrown away: a fight's worth of these was a tenth of all the rubbish the game made. Its spin and where its corners are don't change while it's looked at, so what a shove does to its spin (M)
  //  is worked out the once, and only if something's touching. und: how high the ground is under each corner, asked the once a picture, not for each of the little steps in it; a corner a metre up hasn't got to ask)
  touch(F) { const p = this.pos, px = p.x, py = p.y, pz = p.z, f0 = F.floor(px, pz); if (py - this.r > f0 + 0.5) return 0;
    const q = this.q, qx = q.x, qy = q.y, qz = q.z, qw = q.w, C = this.pts, G = this.und, V = this.v, W = this.w, wide = this.r > 0.25; let vx = V.x, vy = V.y, vz = V.z, wx = W.x, wy = W.y, wz = W.z, deep = 0, hard = 0, set = false, xx = 0, xy = 0, xz = 0, yy = 0, yz = 0, zz = 0;
    for (let k = 0, o = 0; k < this.np; k++, o += 3) { const a = C[o], b = C[o + 1], c = C[o + 2], tx = 2 * (qy * c - qz * b), ty = 2 * (qz * a - qx * c), tz = 2 * (qx * b - qy * a), ry = b + qw * ty + qz * tx - qx * tz, y = py + ry; if (y > f0 + 1) continue; const rx = a + qw * tx + qy * tz - qz * ty, rz = c + qw * tz + qx * ty - qy * tx;
      let g = f0; if (wide) { g = G[k]; if (g !== g) G[k] = g = F.floor(px + rx, pz + rz); } const pen = g - y; if (pen < 0 || pen > 0.6) continue; if (pen > deep) deep = pen; const vn = wz * rx - wx * rz + vy; if (!(vn < 0)) continue;
      if (!set) { set = true; const I = this.inv, i1 = I.x, i2 = I.y, i3 = I.z, a1 = 1 - 2 * (qy * qy + qz * qz), a2 = 2 * (qx * qy - qw * qz), a3 = 2 * (qx * qz + qw * qy), b1 = 2 * (qx * qy + qw * qz), b2 = 1 - 2 * (qx * qx + qz * qz), b3 = 2 * (qy * qz - qw * qx), c1 = 2 * (qx * qz - qw * qy), c2 = 2 * (qy * qz + qw * qx), c3 = 1 - 2 * (qx * qx + qy * qy);
        xx = a1 * a1 * i1 + a2 * a2 * i2 + a3 * a3 * i3; xy = a1 * b1 * i1 + a2 * b2 * i2 + a3 * b3 * i3; xz = a1 * c1 * i1 + a2 * c2 * i2 + a3 * c3 * i3; yy = b1 * b1 * i1 + b2 * b2 * i2 + b3 * b3 * i3; yz = b1 * c1 * i1 + b2 * c2 * i2 + b3 * c3 * i3; zz = c1 * c1 * i1 + c2 * c2 * i2 + c3 * c3 * i3; }
      // (straight up, as hard as it takes to stop it, and a bit more if it came down hard)
      let ux = xz * rx - xx * rz, uy = yz * rx - xy * rz, uz = zz * rx - xz * rz; const jn = -(vn < -1.1 ? 1.33 : 1) * vn / (1 + Math.max(0, uz * rx - ux * rz)); vy += jn; wx += ux * jn; wy += uy * jn; wz += uz * jn; if (-vn > hard) hard = -vn;
      // (and along the ground, against the way it's sliding)
      const sx = wy * rz - wz * ry + vx, sz = wx * ry - wy * rx + vz, vt = Math.sqrt(sx * sx + sz * sz); if (!(vt > 1e-3)) continue; const nx = -sx / vt, nz = -sz / vt, dx = ry * nz, dy = rz * nx - rx * nz, dz = -ry * nx; ux = xx * dx + xy * dy + xz * dz; uy = xy * dx + yy * dy + yz * dz; uz = xz * dx + yz * dy + zz * dz;
      const m = 1 + Math.max(0, (uy * rz - uz * ry) * nx + (ux * ry - uy * rx) * nz), jt = Math.min(0.55 * jn, vt / m); vx += nx * jt; vz += nz * jt; wx += ux * jt; wy += uy * jt; wz += uz * jt; if (vt >= 1.6) F.scrape(this, px + rx, g, pz + rz, vt, jn); }
    if (deep > 0) { p.y += Math.min(0.08, deep * 0.5); wx *= 0.985; wy *= 0.985; wz *= 0.985; } V.x = vx; V.y = vy; V.z = vz; W.x = wx; W.y = wy; W.z = wz; return hard; }
"""
b = b[:i0] + touch + b[i1:]; open(R + 'foe_bits.js', 'w', encoding='utf8').write(b)
sub('foe_bits.js', [
 ("this.pts = new Float32Array(MOST * 3); this.np = 0;", "this.pts = new Float32Array(MOST * 3); this.und = new Float32Array(MOST); this.np = 0;"),
 ("    for (let i = 0; i < n; i++) { this.v.y -= 9.8 * h; this.pos.addScaledVector(this.v, h); const wl = this.w.length(); if (wl > 22) this.w.multiplyScalar(22 / wl); _q.set(this.w.x * h / 2, this.w.y * h / 2, this.w.z * h / 2, 0).multiply(this.q); this.q.set(this.q.x + _q.x, this.q.y + _q.y, this.q.z + _q.z, this.q.w + _q.w).normalize(); hit = Math.max(hit, this.touch(F)); this.v.multiplyScalar(1 - 0.12 * h); this.w.multiplyScalar(1 - 0.5 * h); }",
  "    this.und.fill(NaN); for (let i = 0; i < n; i++) { this.on1(h); const q = this.touch(F); if (q > hit) hit = q; const v = this.v, w = this.w, a = 1 - 0.12 * h, b = 1 - 0.5 * h; v.x *= a; v.y *= a; v.z *= a; w.x *= b; w.y *= b; w.z *= b; }"),
 ("  // against the ground, corner by corner\n",
  "  // a moment on: falling, going, turning\n  on1(h) { const v = this.v, p = this.pos, w = this.w, q = this.q; v.y -= 9.8 * h; p.x += v.x * h; p.y += v.y * h; p.z += v.z * h; const wl = Math.sqrt(w.x * w.x + w.y * w.y + w.z * w.z); if (wl > 22) { const k = 22 / wl; w.x *= k; w.y *= k; w.z *= k; }\n    const e = h / 2, ax = w.x * e, ay = w.y * e, az = w.z * e, bx = q.x, by = q.y, bz = q.z, bw = q.w, x = bx + ax * bw + ay * bz - az * by, y = by + ay * bw + az * bx - ax * bz, z = bz + az * bw + ax * by - ay * bx, W = bw - ax * bx - ay * by - az * bz, l = 1 / (Math.sqrt(x * x + y * y + z * z + W * W) || 1); q.x = x * l; q.y = y * l; q.z = z * l; q.w = W * l; }\n  // against the ground, corner by corner\n"),
])
sub('foe_move.js', [
 ("""function place(f, i, out) { const p = f.K.parts[i]; out.set(p.at[0], p.at[1], p.at[2]); if (f.open[i]) { const k = f.open[i] * GAP * (f.kind === 'big' ? 1.6 : 1), id = p.limb; if (id === 'body' || id === 'head') out.y += k; else if (id[0] === 'a') out.x += k * (p.at[0] > 0 ? 1 : -1); else { out.y -= k; out.x += k * 0.25 * (p.at[0] > 0 ? 1 : -1); } } return out.applyQuaternion(f.Q[p.up]).add(f.P[p.up]); }
function hang(f, i, q) { place(f, i, f.P[i]); f.Q[i].copy(f.Q[f.K.parts[i].up]).multiply(q); }""",
  """// (in plain numbers: they're asked for twenty times over for every one of them, every picture, and each number handed to something else is one made to be thrown away)
function place(f, i, out) { const p = f.K.parts[i], at = p.at, q = f.Q[p.up], P = f.P[p.up]; let a = at[0], b = at[1]; const c = at[2]; if (f.open[i]) { const k = f.open[i] * GAP * (f.kind === 'big' ? 1.6 : 1), id = p.limb; if (id === 'body' || id === 'head') b += k; else if (id[0] === 'a') a += k * (at[0] > 0 ? 1 : -1); else { b -= k; a += k * 0.25 * (at[0] > 0 ? 1 : -1); } }
  const x = q.x, y = q.y, z = q.z, w = q.w, tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a); out.x = a + w * tx + y * tz - z * ty + P.x; out.y = b + w * ty + z * tx - x * tz + P.y; out.z = c + w * tz + x * ty - y * tx + P.z; return out; }
function hang(f, i, q) { place(f, i, f.P[i]); const a = f.Q[f.K.parts[i].up], o = f.Q[i], ax = a.x, ay = a.y, az = a.z, aw = a.w, bx = q.x, by = q.y, bz = q.z, bw = q.w; o.x = ax * bw + aw * bx + ay * bz - az * by; o.y = ay * bw + aw * by + az * bx - ax * bz; o.z = az * bw + aw * bz + ax * by - ay * bx; o.w = aw * bw - ax * bx - ay * by - az * bz; }"""),
])
