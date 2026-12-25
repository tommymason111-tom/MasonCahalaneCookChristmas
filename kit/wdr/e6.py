import sys
p = sys.argv[1]; s = open(p).read()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:120]); s = s.replace(a, b)
r("    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const q = c.getContext('2d'), D = q.createImageData(256, 128), r = [", "    const D = new Uint8Array(256 * 128 * 4), r = [")
r("Math.pow(Math.sin(Math.PI * u), 0.6); } const o = (y * 256 + x) * 4; D.data[o] = D.data[o + 1] = D.data[o + 2] = 255; D.data[o + 3] = Math.round(255 * Math.min(1, a)); } } q.putImageData(D, 0, 0); await breath();\n    const t = this.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g",
  "Math.pow(Math.sin(Math.PI * u), 0.6); } const o = ((127 - y) * 256 + x) * 4; D[o] = D[o + 1] = D[o + 2] = 255; D[o + 3] = Math.round(255 * Math.min(1, a)); } } await breath();\n    this.tex = soft(D, 256, 128); await breath(); const t = this.tex, g")
r("    const c = document.createElement('canvas'); c.width = 128; c.height = 128; const q = c.getContext('2d'), D = q.createImageData(128, 128), S = (a, b, x)", "    const D = new Uint8Array(128 * 128 * 4), S = (a, b, x)")
r("o = (y * 128 + x) * 4; D.data[o] = D.data[o + 1] = D.data[o + 2] = 255; D.data[o + 3] = Math.round(255 * clamp(a, 0, 1)); } } q.putImageData(D, 0, 0); await breath();\n    const t = this.tex2 = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; for",
  "o = ((127 - y) * 128 + x) * 4; D[o] = D[o + 1] = D[o + 2] = 255; D[o + 3] = Math.round(255 * clamp(a, 0, 1)); } } await breath();\n    const t = this.tex2 = soft(D, 128, 128); await breath(); for")
r("export default class Wardrobe {\n", "// a picture straight from its numbers (a canvas to draw it on took a hundredth of a second to be had, all in one piece)\nconst soft = (D, w, h) => { const t = new THREE.DataTexture(D, w, h); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };\n\nexport default class Wardrobe {\n")
open(p, 'w').write(s)
