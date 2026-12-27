// A BIG SHAPE TO THE GRAPHICS CHIP HALF A MEGABYTE TO A PICTURE. three.js sends all of a shape's lists of numbers the first time it's drawn: three megabytes for one of the family, in the one picture.
//   await piecemeal(R, g, on, wait)   g's lists (not its triangles: they go when it's first really drawn), a few to a picture. on(): is it still wanted? wait(): the next picture that's got room (pace.js picture(), handsfull.js whenFree()).
//                                     -> true: they're all there. false: called off, or nothing's being drawn, and whatever's left goes with the first picture it's in, as it always did
//                                     (asked twice for the same shape, it's sent once, and they both wait for it)
//   halfSent(g)                       has it a list that's only part of the way there? NOBODY MAY DRAW IT TILL IT'S ALL THERE: whoever asks for it keeps it out of sight till then
//   whole(g)                          it's wanted this very picture: whatever's not there goes with it, all of it
//   bare(R, a, used)                  a long list with nothing in it yet, or hardly anything: when it goes, there's only room made for it (the chip has that all noughts to start with), and used() bytes of it sent. After that it's what's put in it, as it's put in (addUpdateRange)
//   lengths(R, a)                     a list of triangles that's over: whoever's drawing the shape (none of it) sends that, a length to each picture. -> null (it isn't over), or { more(): it's been drawn: is there another to go?   end(): that's it, finished or not }
// A list that's over half a megabyte by itself goes in lengths: there's room made for all of it on the chip with nothing in it, and then it's filled.
// By a stand-in that's never seen: nothing's drawn of it, so there's no shader wanted, but its numbers have gone (early.js has the same)
import * as THREE from 'three';
export const MOST = 524288; const GOING = new WeakMap(), HALF = new WeakSet(), ROOM = new WeakMap(), nap = (ms) => new Promise(r => setTimeout(r, ms));
export const halfSent = (g) => HALF.has(g.index) || Object.values(g.attributes).some(a => HALF.has(a));
export const inParts = (a) => HALF.has(a);      // (one list)
export const whole = (g) => { for (const a of [g.index, ...Object.values(g.attributes)]) if (HALF.delete(a)) { ROOM.delete(a.array); a.clearUpdateRanges(); a.needsUpdate = true; } };
// (ROOM: a list whose room's to be made empty, and how many bytes of it go in at once, or a function that says)
function door(gl) { if (gl.__room) return; gl.__room = true; const real = gl.bufferData; gl.bufferData = function (t, a, ...r) { let n = a && typeof a === 'object' ? ROOM.get(a) : undefined; if (n === undefined) return real.call(this, t, a, ...r); ROOM.delete(a); if (typeof n === 'function') n = n(); real.call(this, t, a.byteLength, ...r); if (n) this.bufferSubData(t, 0, a, 0, n / a.BYTES_PER_ELEMENT); }; }
export function bare(R, a, used) { door(R.getContext()); ROOM.set(a.array, used); }
const plain = (a) => !a.isInterleavedBufferAttribute && !a.isGLBufferAttribute && a.onUploadCallback === THREE.BufferAttribute.prototype.onUploadCallback && !a.updateRanges.length, size = (a) => { const l = a.data ? a.data.array : a.array; return (l && l.byteLength) || 0; };
// (what goes in each picture: [list, from, how many bytes])
export function loads(g) { const out = []; let now = null, n = 0; const seen = new Set(), next = () => { now = []; n = 0; out.push(now); }; next();
  for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], id = a.data || a; if (seen.has(id)) continue; seen.add(id); const all = size(a); if (all <= MOST || !plain(a)) { if (n && n + all > MOST) next(); now.push([a, 0, all, all]); n += all; continue; }
    const w = a.itemSize * a.array.BYTES_PER_ELEMENT; let at = 0; while (at < all) { let z = Math.min(all - at, Math.floor((MOST - n) / w) * w); if (z < Math.min(all - at, 65536)) { next(); continue; } now.push([a, at, z, all]); n += z; at += z; } }
  return out.filter(l => l.length); }
export function piecemeal(R, scene, g, on, wait) { let p = GOING.get(g); if (p) return p; p = send(R, scene, g, on, wait).catch(() => false).then(ok => { if (!ok) GOING.delete(g); return ok; }); GOING.set(g, p); g.addEventListener('dispose', () => GOING.delete(g)); return p; }
async function send(R, scene, g, on, wait) {
  door(R.getContext()); const b = new THREE.BufferGeometry(), m = new THREE.MeshBasicMaterial(), q = new THREE.Mesh(b, m), tick = new THREE.BufferAttribute(new Uint8Array(4), 4), L = loads(g), part = new Set(); let there = false; tick.onUpload(() => { there = true; });
  m.visible = false; b.boundingSphere = new THREE.Sphere(); q.name = 'getting ready'; q.userData.live = true; q.frustumCulled = q.matrixAutoUpdate = false; q.raycast = () => {};
  try { for (const a of Object.values(g.attributes)) while (HALF.has(a)) { if (!on()) return false; await wait(); await nap(5); }      // (somebody else's shape has the same list, and it's on its way)
    for (const l of L) { if (!on()) return false; const now = { tick }, first = [], done = []; let i = 0;
      for (const [a, at, z, all] of l) { if (z < all) { if (part.has(a) === false && at === 0) { ROOM.set(a.array, z); part.add(a); HALF.add(a); first.push(a); } else if (part.has(a)) { const e = a.array.BYTES_PER_ELEMENT; a.addUpdateRange(at / e, z / e); a.needsUpdate = true; if (at + z === all) done.push(a); } else continue; } now['l' + i++] = a; }
      if (!i) continue; tick.needsUpdate = true; there = false; b.attributes = now; if (!q.parent) scene.add(q); for (let k = 0; !there && k < 3; k++) { await wait(); if (!there) await nap(5); } if (!there) return false;
      for (const a of first) if (ROOM.delete(a.array)) done.push(a); for (const a of done) { part.delete(a); HALF.delete(a); } }      // (its room wasn't asked for: it was there already, all of it)
    return on(); }
  finally { q.removeFromParent(); b.attributes = { tick }; b.dispose(); m.dispose(); for (const a of part) { HALF.delete(a); ROOM.delete(a.array); a.clearUpdateRanges(); a.needsUpdate = true; } } }      // (called off in the middle of a list: all of it goes the next time it's drawn)
export function lengths(R, a) { const all = a ? size(a) : 0; if (all <= MOST || !plain(a)) return null; door(R.getContext()); const e = a.array.BYTES_PER_ELEMENT; let at = MOST, left = true; ROOM.set(a.array, MOST); HALF.add(a);
  return { more() { if (ROOM.has(a.array) || a.updateRanges.length) return false; if (at >= all) { left = false; return false; } const z = Math.min(MOST, all - at); a.addUpdateRange(at / e, z / e); a.needsUpdate = true; at += z; return true; },
    end() { HALF.delete(a); if (ROOM.delete(a.array) || !left) return; a.clearUpdateRanges(); a.needsUpdate = true; } }; }
