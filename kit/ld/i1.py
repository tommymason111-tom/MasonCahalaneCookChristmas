import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/xmas/vrmenu.js', [
("  const makeTips = () => { tips = HOWTO.map((_, i) => null); };\n  return {\n", "  const makeTips = () => { tips = HOWTO.map((_, i) => null); }, tipPic = (i) => tips[i] || (tips[i] = V.print(tw, th, (g, W, H) => howCard(g, W, H, i, { dots: false }), 1200)), sent = new Set();\n  return {\n    // (what it'll say, and how to play, painted and on the chip before they're wanted: a bit each time it's asked, and false when there's nothing left. They were all painted, and sent, in the very picture after your last card)\n    ahead(big, send) { if (!inked) return false; if (big !== said) { said = big; print(big); sent.delete(words); return true; } if (!sent.has(words)) { sent.add(words); send(words); return true; }\n      if (!tips) makeTips(); const i = tips.findIndex(t => !t || !sent.has(t)); if (i < 0) return false; if (!tips[i]) tipPic(i); else { sent.add(tips[i]); send(tips[i]); } return true; },\n"),
("    pic() { const T = tips[tip] || (tips[tip] = V.print(tw, th, (g, W, H) => howCard(g, W, H, tip, { dots: false }), 1200)); this.tip", "    pic() { const T = tipPic(tip); this.tip"),
("if (inked && !this.tip) { makeTips(); this.tip = V.cardMesh(tips[tip] = V.print(tw, th, (g, W, H) => howCard(g, W, H, tip, { dots: false }), 1200), tw, th);", "if (inked && !this.tip) { if (!tips) makeTips(); this.tip = V.cardMesh(tipPic(tip), tw, th);"),
])
rep('js/xmas/vrwait.js', [
("if (this.piece.show) this.piece.show(!M.on); if (!M.on) this.piece.update(dt, this.k, this.words);", "if (this.piece.show) this.piece.show(!M.on); if (!M.on) this.piece.update(dt, this.k, this.words); else this.signs(dt);"),
("  // how far it's got: it only ever goes up\n", "  // (the piece's own signs got ready while there are cards to pick, a bit every quarter of a second, when you're not looking round. soon: what it'll say. main.js)\n  signs(dt) { if (!this.soon || !this.piece.ahead || this.steady.moving || !this.menus.painted || (this.signT = (this.signT || 0) - dt) > 0) return; this.signT = 0.25; this.piece.ahead(this.soon, (t) => { try { this.r.initTexture(t); } catch (e) {} }); }\n  // how far it's got: it only ever goes up\n"),
])
rep('js/xmas/main.js', [
("  while (free() && !M.painted) { await nextFrame(); if (free()) M.ahead(); } if (free()) await drawn(); PM('hall-all');", "  while (free() && !M.painted) { await nextFrame(); if (free()) M.ahead(); } while (free() && h.piece.ahead && h.piece.ahead(sayWait(), (t) => { try { renderer.initTexture(t); } catch (e) {} })) await nextFrame(); if (free()) await drawn(); PM('hall-all');"),
("  if (!looping) loopOn(); hallNow().choose('start',", "  if (!looping) loopOn(); hallNow().soon = sayWait(); hallNow().choose('start',"),
("!await packedInStrips(renderer, t, rest)) renderer.initTexture(t);", "!await packedInStrips(renderer, t, rest) && !await numbersInStrips(renderer, t, rest)) renderer.initTexture(t);"),
("import { inStrips, picInStrips, packedInStrips, bigPic }", "import { inStrips, picInStrips, packedInStrips, numbersInStrips, bigPic }"),
])
rep('js/sharper.js', [
("// A BLOCK OF LAYERS (the light in the air: lightvol.js), a few layers at a time\n", """// AND FOR ONE THAT'S A LIST OF NUMBERS (where the sun gets to in the park: eight megabytes), some rows of it at a time. Says false if it isn't one, or it's small
export async function numbersInStrips(renderer, t, pace, mb = 1) {
  const i = t.image, gl = renderer.getContext(), st = renderer.state, P = renderer.properties, each = { [THREE.RGBAFormat]: [4, gl.RGBA], [THREE.RGFormat]: [2, gl.RG], [THREE.RedFormat]: [1, gl.RED] }[t.format];
  if (!t.isDataTexture || !each || t.type !== THREE.UnsignedByteType || !(i && i.data instanceof Uint8Array) || i.data.byteLength !== i.width * i.height * each[0] || i.data.byteLength < 2e6 || t.generateMipmaps || t.mipmaps.length || t.flipY || P.get(t).__webglTexture || !t.source.dataReady || !t.version) return false;
  const v = t.version, W = i.width, H = i.height, data = i.data, after = t.onUpdate; t.onUpdate = null; t.source.dataReady = false; try { renderer.initTexture(t); } finally { t.source.dataReady = true; t.onUpdate = after; } const at = P.get(t).__webglTexture; if (!at) return false;
  for (let y = 0, h = 0; y < H; y += h) { if (y && !roomy()) await pace(); if (P.get(t).__webglTexture !== at || t.version !== v) return true; h = Math.min(H - y, Math.max(16, Math.floor(piece(mb * 1048576) / each[0] / W)));
    st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D, at); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0);
    st.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, W, h, each[1], gl.UNSIGNED_BYTE, data.subarray(y * W * each[0], (y + h) * W * each[0])); }
  if (after && t.onUpdate === after) after(t); return true;
}
// A BLOCK OF LAYERS (the light in the air: lightvol.js), a few layers at a time
"""),
])
