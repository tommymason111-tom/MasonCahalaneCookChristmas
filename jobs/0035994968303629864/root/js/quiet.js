// NOTHING MADE JUST TO BE THROWN AWAY. A browser stops everything for 20 to 30 thousandths of a second every so often to clear out what's been made and finished with, and in a headset that's a
// picture missed. Two of the biggest makers aren't the game's own: the browser's own Math.hypot (a list made and every number wrapped up, each time: it's asked thousands of times a picture), and
// three.js handing numbers to the graphics chip (each number wrapped up again on its way). These are those two done without making anything. The answers are the same to the last bit
// (worked out just as the browser does it: tried on forty million numbers), and so is what the chip's given.
// Fetched before everything else (main.js, menu.js), so everybody's Math.hypot is this one.
const own = Math.hypot;
function two(x, y) { const a = Math.abs(x), b = Math.abs(y), m = a > b ? a : b; if (!(m > 0 && m < Infinity && a + b === a + b)) return own(x, y);
  const p = a / m, q = b / m, s = p * p; return Math.sqrt(s + q * q) * m; }
function three(x, y, z) { const a = Math.abs(x), b = Math.abs(y), c = Math.abs(z); let m = a > b ? a : b; if (c > m) m = c; if (!(m > 0 && m < Infinity && a + b + c === a + b + c)) return own(x, y, z);
  const p = a / m, q = b / m, r = c / m, s = p * p, y1 = q * q, t = s + y1; return Math.sqrt(t + (r * r - ((t - s) - y1))) * m; }
// (the browser's own keeps what's lost in the adding up and puts it back: so does `three`. In three pieces so each is small enough to be built in where it's used)
function hypot(x, y, z) { const n = arguments.length; return n === 2 ? two(x, y) : n === 3 ? three(x, y, z) : own.apply(Math, arguments); }
if (!own.quiet) { hypot.quiet = true; Math.hypot = hypot; }

// THREE.JS'S NUMBERS. It keeps what it last sent to each place in a shader and only sends what's changed. So does this, in the very form it's sent in.
const f32 = Math.fround, blank = (n) => new Float32Array(n).fill(NaN);
function v1(gl, v) { const c = this.cache; if (typeof v !== 'number') { if (v === undefined && this.none) return; this.none = false; gl.uniform1f(this.addr, v); c[0] = NaN; return; } if (c[0] === f32(v)) return; this.none = false; c[0] = v; gl.uniform1fv(this.addr, c); }
// (AS: what's asked for, in the very form it's sent in: put in a list to be made that, not asked of Math.fround, which in all but the browser's quickest code wraps each number up going in and coming out)
const AS = new Float32Array(4);
function v2(gl, v) { const c = this.cache; if (v.isVector2 === true || v.x !== undefined) { AS[0] = v.x; AS[1] = v.y; } else { AS[0] = v[0]; AS[1] = v[1]; } if (c[0] === AS[0] && c[1] === AS[1]) return; c[0] = AS[0]; c[1] = AS[1]; gl.uniform2fv(this.addr, c); }
function v3(gl, v) { if (v.isVector3 === true) xyz(v); else if (v.isColor === true) rgb(v); else if (v.x !== undefined) { AS[0] = v.x; AS[1] = v.y; AS[2] = v.z; } else if (v.r !== undefined) { AS[0] = v.r; AS[1] = v.g; AS[2] = v.b; } else { AS[0] = v[0]; AS[1] = v[1]; AS[2] = v[2]; }
  const c = this.cache; if (c[0] === AS[0] && c[1] === AS[1] && c[2] === AS[2]) return; c[0] = AS[0]; c[1] = AS[1]; c[2] = AS[2]; gl.uniform3fv(this.addr, c); }
const xyz = (v) => { AS[0] = v.x; AS[1] = v.y; AS[2] = v.z; }, rgb = (v) => { AS[0] = v.r; AS[1] = v.g; AS[2] = v.b; };
function v4(gl, v) { const c = this.cache; if (v.isVector4 === true || v.x !== undefined) { AS[0] = v.x; AS[1] = v.y; AS[2] = v.z; AS[3] = v.w; } else { AS[0] = v[0]; AS[1] = v[1]; AS[2] = v[2]; AS[3] = v[3]; }
  if (c[0] === AS[0] && c[1] === AS[1] && c[2] === AS[2] && c[3] === AS[3]) return; c[0] = AS[0]; c[1] = AS[1]; c[2] = AS[2]; c[3] = AS[3]; gl.uniform4fv(this.addr, c); }
function m3(gl, v) { const c = this.cache, e = v.elements === undefined ? v : v.elements; if (table(c, e, 9)) return; gl.uniformMatrix3fv(this.addr, false, c); }
// (the same as what's there? Written over it as it goes, if it isn't)
function table(c, e, n) { let same = true; for (let i = 0; i < n; i++) { AS[0] = e[i]; if (c[i] !== AS[0]) { same = false; c[i] = AS[0]; } } return same; }
function m4(gl, v) { const c = this.cache, e = v.elements === undefined ? v : v.elements; if (table(c, e, 16)) return; gl.uniformMatrix4fv(this.addr, false, c); }
const HOW = { 0x1406: [v1, 1], 0x8b50: [v2, 2], 0x8b51: [v3, 3], 0x8b52: [v4, 4], 0x8b5b: [m3, 9], 0x8b5c: [m4, 16] };      // (one number, two, three, four; a table of nine, of sixteen. Everything else, pictures and long lists: three.js's own way)
// LISTS SENT AS PICTURES: everybody's bones, and where each of a lot drawn as one is, every picture. Sent again, three.js makes a name out of fourteen things about it, sets it all up as if it were new, and sets six
// things about how it's looked at, a dozen of them a picture. One it's sent before, whose numbers are all that's changed, only has its numbers sent here: the same numbers to the same place.
let R = null, sent = false; const FORM = { 1023: 0x1908, 1029: 0x8d94 }, KIND = { 1015: 0x1406, 1014: 0x1405 };      // (four numbers with a point in them to a dot, or one whole one)
function send(gl, t, slot) {
  if (!R || t.isDataTexture !== true || !(t.version > 0)) return false; const P = R.properties.get(t), from = t.source, S = R.properties.get(from); if (P.__version === undefined || P.__version === t.version || P.__webglTexture === undefined || S.__version === undefined || S.__version === from.version) return false;
  const f = FORM[t.format], k = KIND[t.type], im = t.image; if (!f || !k || !from.dataReady || t.colorSpace !== '' || t.generateMipmaps || t.mipmaps.length || t.flipY || t.premultiplyAlpha || t.unpackAlignment !== 4 && t.unpackAlignment !== 1 || !im || !im.data) return false;
  const st = R.state; st.bindTexture(gl.TEXTURE_2D, P.__webglTexture, gl.TEXTURE0 + slot); st.activeTexture(gl.TEXTURE0 + slot); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, t.unpackAlignment); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, im.width, im.height, f, k, im.data); S.__version = from.version; if (t.onUpdate) t.onUpdate(t); P.__version = t.version; return true; }
// (three.js keeps the thing that does the sending to itself: it's handed over the first time a shader's given a picture)
function first(u) { const own = u.setValue; u.setValue = function (gl, v, T) { u.setValue = own; if (T && T.setTexture2D && !T.hushed) { T.hushed = sent = true; const was = T.setTexture2D; T.setTexture2D = function (t, slot) { if (!send(gl, t, slot)) was.call(T, t, slot); }; } own.call(u, gl, v, T); }; }
export function hush(seq) { for (const u of seq) { if (u.seq) hush(u.seq); else if (u.size === undefined && HOW[u.type] && u.cache && !u.cache.length) { const h = HOW[u.type]; u.cache = blank(h[1]); u.none = true; u.setValue = h[0]; } else if (u.type === 0x8b5e && u.size === undefined && !sent) first(u); } }
// each shader's places are only looked up the first time it's used: they're changed over then
const over = (p) => { const get = p.getUniforms; if (!get || p.hushed) return; p.hushed = true; p.getUniforms = function () { const u = get.call(this); p.getUniforms = get; hush(u.seq); return u; }; };
export function quiet(renderer) { const L = renderer.info.programs; if (!L || L.hushed) return; R = renderer; sent = false; L.hushed = true; for (const p of L) over(p); const put = L.push; L.push = function (p) { over(p); return put.call(this, p); }; }
