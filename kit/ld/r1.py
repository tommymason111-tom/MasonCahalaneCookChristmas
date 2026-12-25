import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/xmas/reach.js', [
("""    for (let i = 0; i < pos.count; i++) { const k = Math.round(pos.getX(i) * 5000) + ',' + Math.round(pos.getY(i) * 5000) + ',' + Math.round(pos.getZ(i) * 5000); let j = at.get(k);""",
"""    // (which corners are in the same place, to a fifth of a millimetre: the three of them as one number, unless the thing's thirteen metres long. Words made of them were most of the sums in here)
    for (let i = 0; i < pos.count; i++) { const x = Math.round(pos.getX(i) * 5000), y = Math.round(pos.getY(i) * 5000), z = Math.round(pos.getZ(i) * 5000), k = Math.abs(x) < 65535 && Math.abs(y) < 65535 && Math.abs(z) < 65535 ? ((x + 65536) * 131072 + y + 65536) * 131072 + z + 65536 : x + ',' + y + ',' + z; let j = at.get(k);"""),
("""    const M = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), got = new Map();
""",
"""    const M = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), got = new Map(), w = new Float64Array(pos.count * 3); for (let i = 0; i < pos.count; i++) { p.fromBufferAttribute(pos, i).applyMatrix4(M); w[i * 3] = p.x; w[i * 3 + 1] = p.y; w[i * 3 + 2] = p.z; }
"""),
("""for (let j = 0; j < 3; j++) { p.fromBufferAttribute(pos, ix ? ix.getX(i + j) : i + j).applyMatrix4(M); c.box.expandByPoint(p); c.tri.push(p.x, p.y, p.z); } } });""",
"""for (let j = 0; j < 3; j++) { const q = (ix ? ix.getX(i + j) : i + j) * 3; p.set(w[q], w[q + 1], w[q + 2]); c.box.expandByPoint(p); c.tri.push(p.x, p.y, p.z); } } });"""),
])
