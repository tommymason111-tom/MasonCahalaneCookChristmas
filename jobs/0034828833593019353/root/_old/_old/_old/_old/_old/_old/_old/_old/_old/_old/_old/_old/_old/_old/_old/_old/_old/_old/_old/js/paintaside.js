// WORDS PAINTED TO ONE SIDE (headset and phones). Every time somebody says something their speech bubble's painted and sent to the graphics chip, and so
// is each new POW! and BONK!. Each held a whole picture up. Nobody notices one, but carry someone through a room full of family and
// everybody you brush past says something: hitch after hitch, just when you're moving most.
// So in a headset, and on a phone, another part of the processor paints them (the very same painting), and they go up to the chip a strip a picture. A
// bubble's up a few hundredths of a second after it's asked for. Computers, and anywhere that can't do this: as they always were.
import * as THREE from 'three';
import { fitText, roundRect, FONT } from './textures.js';
import { PHONE } from './quality.js';

// a speech bubble: d = { text, lp: lineParts(text), color, name, k (its size: 1 = 1024 x 512) }
export function paintBubble(g, d) {
  const w = 1024, h = 512, k = d.k || 1, lp = d.lp; g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,0.25)'; roundRect(g, 26, 26, w - 40, h - 130, 60); g.fill();
  g.fillStyle = '#ffffff'; roundRect(g, 16, 16, w - 40, h - 130, 60); g.fill();
  g.beginPath(); g.moveTo(w / 2 - 50, h - 116); g.lineTo(w / 2 + 30, h - 116); g.lineTo(w / 2 - 30, h - 20); g.closePath(); g.fill();
  g.lineWidth = 10; g.strokeStyle = d.color;
  roundRect(g, 16, 16, w - 40, h - 130, 60); g.stroke();
  g.beginPath(); g.moveTo(w / 2 - 50, h - 112); g.lineTo(w / 2 - 30, h - 20); g.lineTo(w / 2 + 30, h - 112); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(w / 2 - 44, h - 125, 70, 14);
  g.font = '900 34px Arial'; g.fillStyle = d.color; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(d.name, 60, 66);
  if (!lp.has) fitText(g, d.text, 56, 84, w - 120, h - 230, 64, { color: '#111' });
  else { fitText(g, lp.say || '…', 56, 84, w - 120, (h - 230) * 0.6, 60, { color: '#111' });      // (what they say, then what the narrator says they did, in italics)
    let f = 40, lines; const wrapI = (t) => { const out = []; let cur = ''; for (const wd of t.split(' ')) { const n = cur ? cur + ' ' + wd : wd; if (g.measureText(n).width > w - 120 && cur) { out.push(cur); cur = wd; } else cur = n; } if (cur) out.push(cur); return out; };
    do { g.font = `italic 700 ${f}px Arial`; lines = wrapI(lp.dir); f -= 2; } while (lines.length * (f + 6) > (h - 230) * 0.4 && f > 16);
    g.fillStyle = '#555'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, w / 2 - 4, 84 + (h - 230) * 0.6 + (i + 0.5) * (f + 6))); }
}
// a comic word: d = { word, color }, 512 x 192
export function paintWord(g, d) {
  const w = 512, h = 192, word = d.word, color = d.color;
  // always the whole thing: shrink to fit, and a long line goes onto two (it used to be cut off at the sides)
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  let f = 120, lines = [word]; g.font = `900 ${f}px ${FONT}`;
  while (g.measureText(word).width > w - 36 && f > 60) { f -= 4; g.font = `900 ${f}px ${FONT}`; }
  if (g.measureText(word).width > w - 36) { const ws = word.split(' '); let best = [word], bw = Infinity; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < bw) { bw = m; best = [a, b]; } } lines = best;
    f = 84; g.font = `900 ${f}px ${FONT}`; while (Math.max(...lines.map(l => g.measureText(l).width)) > w - 36 && f > 22) { f -= 3; g.font = `900 ${f}px ${FONT}`; } }
  const lh = f * 1.05, y0 = h / 2 - (lines.length - 1) * lh / 2, sw = Math.max(8, f * 0.22);
  // readable on anything: a soft dark shadow round the whole word (lifts it off mid-tone walls, brick, grass), a thick
  // black outline, then the letters themselves. Yellow (the old default) was nearly invisible against its own white
  // edge (1.4:1) and washed out on the cream walls; white on black is 18.9:1. Other colours (green for good, red for
  // bad) keep their colour but get the same black outline instead of a white one.
  const fill = /^#ff[cde]/i.test(color) || color === '#ffd400' ? '#ffffff' : color;
  lines.forEach((l, i) => { const y = y0 + i * lh;
    g.save(); g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = sw * 1.4; g.lineWidth = sw * 1.15; g.strokeStyle = '#000'; g.strokeText(l, w / 2, y); g.restore();
    g.lineWidth = sw; g.strokeStyle = '#000'; g.strokeText(l, w / 2, y); g.fillStyle = fill; g.fillText(l, w / 2, y); });
}

const ROWS = 64, WAIT = 60;      // (a strip: this many lines a picture, a quarter of a megabyte at most; and how many pictures the painter's given before it's given up on)
let on = false, worker = null, dead = false, n = 0; const asked = new Map(), up = [];
function painter() {
  if (worker || dead) return worker;
  try { if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') { dead = true; return null; }
    // (upside down on the way out: that's how the chip keeps them. The same functions as above, handed over as they are)
    const src = `const FONT = ${JSON.stringify(FONT)}; ${wrap}\n${fitText}\n${roundRect}\nconst PAINT = { bubble: ${paintBubble}, word: ${paintWord} }, cs = {}, spare = [];
      onmessage = (e) => { if (e.data.back) { if (spare.length < 3) spare.push(e.data.back); return; } const { id, kind, d, w, h } = e.data; try { const key = w + 'x' + h; let g = cs[key]; if (!g) { const c = new OffscreenCanvas(w, h); g = cs[key] = c.getContext('2d', { willReadFrequently: true }); } g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); PAINT[kind](g, d); g.restore();
        const a = g.getImageData(0, 0, w, h).data, s = spare.findIndex(b => b.byteLength === a.length), o = s < 0 ? new Uint8Array(a.length) : new Uint8Array(spare.splice(s, 1)[0]), r = w * 4; for (let y = 0; y < h; y++) o.set(a.subarray(y * r, y * r + r), (h - 1 - y) * r); postMessage({ id, px: o }, [o.buffer]); } catch (x) { postMessage({ id, bad: String(x) }); } };`;
    worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    worker.onmessage = (e) => { const j = asked.get(e.data.id); if (!j) { back(e.data); return; } asked.delete(e.data.id); if (e.data.bad) { console.warn('painting words aside', e.data.bad); giveUp(j); } else { j.px = e.data.px; j.y = 0; up.push(j); } };
    worker.onerror = (e) => { console.warn('painting words aside', e.message || e); giveUp(); };
  } catch (e) { dead = true; worker = null; }
  return worker;
}
// (textures.js's own line-wrapping, word for word, for fitText to use over there: it isn't given out by that file, and touching that file
// puts every ready-made picture (assets/ready/) out of date)
function wrap(g, text, maxW) {
  const out = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const test = line ? line + ' ' + word : word;
      if (g.measureText(test).width > maxW && line) { out.push(line); line = word; }
      else line = test;
    }
    out.push(line);
  }
  return out;
}
// (what it was painted into goes back to the painter for the next one. A bubble's two megabytes, and somebody's always saying something: let go of instead, they
// added up till the browser had to stop and clear up, a fortieth of a second at a time)
function back(j) { const b = j.px && j.px.buffer; j.px = null; if (b && b.byteLength && worker) worker.postMessage({ back: b }, [b]); }
function giveUp(more) { dead = true; on = false; const L = [...asked.values()]; if (more) L.push(more); asked.clear(); for (const j of L) j.fail(); }

// paint kind ('bubble' | 'word') from d, w x h, into the texture tex; then done(). false = can't here: paint it the ordinary way.
// key: whose it is (a newer one for the same takes over); fail(): it couldn't be after all
export function paintAside(kind, d, w, h, tex, key, done, fail) {
  if (!on || !painter()) return false;
  for (const [id, j] of asked) if (j.key === key) asked.delete(id); unpaint(key);
  const id = ++n; asked.set(id, { id, key, tex, w, h, done, fail, t: 0, px: null, y: 0 }); worker.postMessage({ id, kind, d, w, h }); return true;
}
// (the painter got in before anybody's said anything: starting it takes a moment)
export function readyAside() { painter(); }
export function dropAside(key) { for (const [id, j] of asked) if (j.key === key) asked.delete(id); unpaint(key); }
function unpaint(key) { for (let i = up.length - 1; i >= 0; i--) if (up[i].key === key) back(up.splice(i, 1)[0]); }
// each picture: the next strip of whatever's painted goes up
export function asideTick(renderer, inHeadset) {
  on = (inHeadset || PHONE) && !dead; if (asked.size) for (const j of asked.values()) if (++j.t > WAIT) { giveUp(); break; }
  const j = up[0]; if (!j) return; if (j.key && j.key.disposed) { back(up.shift()); return; }      // (they've gone since)
  const p = renderer.properties, gl = renderer.getContext();
  if (!p.get(j.tex).__webglTexture) { const s = j.tex.source, r = s.dataReady; s.dataReady = false; renderer.initTexture(j.tex); s.dataReady = r; return; }      // (its place on the chip made this picture, with nothing in it yet, and filled in from the next)
  const rows = Math.min(ROWS, j.h - j.y, Math.max(1, Math.floor(ROWS * 1024 / j.w))), r = j.w * 4; renderer.state.bindTexture(gl.TEXTURE_2D, p.get(j.tex).__webglTexture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, j.y, j.w, rows, gl.RGBA, gl.UNSIGNED_BYTE, j.px, j.y * r);
  j.y += rows; if (j.y >= j.h) { up.shift(); back(j); j.done(); }
}
// a texture with nothing in it yet, to be painted into
export function blankTex(w, h) { const t = new THREE.Texture({ width: w, height: h }); t.source.dataReady = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
