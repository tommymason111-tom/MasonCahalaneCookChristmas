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
function v2(gl, v) { const c = this.cache; let x, y; if (v.isVector2 === true || v.x !== undefined) { x = f32(v.x); y = f32(v.y); } else { x = f32(v[0]); y = f32(v[1]); } if (c[0] === x && c[1] === y) return; c[0] = x; c[1] = y; gl.uniform2fv(this.addr, c); }
function v3(gl, v) { const c = this.cache; let x, y, z; if (v.isVector3 === true) { x = f32(v.x); y = f32(v.y); z = f32(v.z); } else if (v.isColor === true) { x = f32(v.r); y = f32(v.g); z = f32(v.b); } else if (v.x !== undefined) { x = f32(v.x); y = f32(v.y); z = f32(v.z); } else if (v.r !== undefined) { x = f32(v.r); y = f32(v.g); z = f32(v.b); } else { x = f32(v[0]); y = f32(v[1]); z = f32(v[2]); }
  if (c[0] === x && c[1] === y && c[2] === z) return; c[0] = x; c[1] = y; c[2] = z; gl.uniform3fv(this.addr, c); }
function v4(gl, v) { const c = this.cache; let x, y, z, w; if (v.isVector4 === true || v.x !== undefined) { x = f32(v.x); y = f32(v.y); z = f32(v.z); w = f32(v.w); } else { x = f32(v[0]); y = f32(v[1]); z = f32(v[2]); w = f32(v[3]); }
  if (c[0] === x && c[1] === y && c[2] === z && c[3] === w) return; c[0] = x; c[1] = y; c[2] = z; c[3] = w; gl.uniform4fv(this.addr, c); }
function m3(gl, v) { const c = this.cache, e = v.elements === undefined ? v : v.elements; let i = 0; while (i < 9 && c[i] === f32(e[i])) i++; if (i === 9) return; for (i = 0; i < 9; i++) c[i] = e[i]; gl.uniformMatrix3fv(this.addr, false, c); }
function m4(gl, v) { const c = this.cache, e = v.elements === undefined ? v : v.elements; let i = 0; while (i < 16 && c[i] === f32(e[i])) i++; if (i === 16) return; for (i = 0; i < 16; i++) c[i] = e[i]; gl.uniformMatrix4fv(this.addr, false, c); }
const HOW = { 0x1406: [v1, 1], 0x8b50: [v2, 2], 0x8b51: [v3, 3], 0x8b52: [v4, 4], 0x8b5b: [m3, 9], 0x8b5c: [m4, 16] };      // (one number, two, three, four; a table of nine, of sixteen. Everything else, pictures and long lists: three.js's own way)
export function hush(seq) { for (const u of seq) { if (u.seq) hush(u.seq); else if (u.size === undefined && HOW[u.type] && u.cache && !u.cache.length) { const h = HOW[u.type]; u.cache = blank(h[1]); u.none = true; u.setValue = h[0]; } } }
// each shader's places are only looked up the first time it's used: they're changed over then
const over = (p) => { const get = p.getUniforms; if (!get || p.hushed) return; p.hushed = true; p.getUniforms = function () { const u = get.call(this); p.getUniforms = get; hush(u.seq); return u; }; };
export function quiet(renderer) { const L = renderer.info.programs; if (!L || L.hushed) return; L.hushed = true; for (const p of L) over(p); const put = L.push; L.push = function (p) { over(p); return put.call(this, p); }; }
