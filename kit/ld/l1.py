import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/things.js', [
("p = new Float32Array(r.n * 3), k = new Float32Array(r.n * 3), g = new THREE.BufferGeometry();\n  for (let i = 0; i < p.length; i++) { const a = i % 3; p[i] = r.lo[a] + P[i] / 65535 * r.d[a]; k[i] = K[i] / 127; }\n",
"""p = new Float32Array(r.n * 3), k = new Float32Array(r.n * 3), g = new THREE.BufferGeometry(), m = p.length, a0 = r.lo[0], a1 = r.lo[1], a2 = r.lo[2], d0 = r.d[0], d1 = r.d[1], d2 = r.d[2];
  // (a corner at a time, and how big it is and where its middle is worked out as it goes: a quarter of a million numbers for a house. The same answers three.js gets going over them all twice more)
  let x0 = 65535, y0 = 65535, z0 = 65535, x1 = 0, y1 = 0, z1 = 0; for (let i = 0; i < m; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; p[i] = a0 + x / 65535 * d0; p[i + 1] = a1 + y / 65535 * d1; p[i + 2] = a2 + z / 65535 * d2; }
  for (let i = 0; i < m; i++) k[i] = K[i] / 127;
"""),
("g.setIndex(new THREE.BufferAttribute(I.slice(), 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;\n}",
"""g.setIndex(new THREE.BufferAttribute(I.slice(), 1)); if (!m) { g.computeBoundingBox(); g.computeBoundingSphere(); return g; }
  const f = Math.fround, b = g.boundingBox = new THREE.Box3(new THREE.Vector3(f(a0 + x0 / 65535 * d0), f(a1 + y0 / 65535 * d1), f(a2 + z0 / 65535 * d2)), new THREE.Vector3(f(a0 + x1 / 65535 * d0), f(a1 + y1 / 65535 * d1), f(a2 + z1 / 65535 * d2))), s = g.boundingSphere = new THREE.Sphere(); b.getCenter(s.center);
  const { x: cx, y: cy, z: cz } = s.center; let R = 0; for (let i = 0; i < m; i += 3) { const x = cx - p[i], y = cy - p[i + 1], z = cz - p[i + 2], q = x * x + y * y + z * z; if (q > R) R = q; } s.radius = Math.sqrt(R); return g;
}"""),
])
