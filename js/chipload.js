// HOW MUCH THE GRAPHICS CHIP'S BEEN HANDED SINCE THE LAST PICTURE (a headset: a house got ready behind the hallway)
//
// The page hands the chip a shader, a picture or a shape in next to no time and carries on, so by the page's clock it's free. The
// chip gets through them one after another, though, and the next picture waits behind them all: fifteen shaders at once is a stop,
// however quick the page was. So what's handed over is counted, and step() (pace.js) and the loops that send things stop for the
// next picture once it's had enough for one.
//   countOn(gl)       starts counting what goes through this one
//   setCap(fn)        fn() says how much is enough for one picture ({ sh: shaders, mb: megabytes }), or null: as much as you like
//   full()            has it had enough?
//   fullOf()          ... of what? 'sh' or 'mb'
//   sent()            has it been handed anything since the last picture?
//   wasSent()         was anything handed over between the last two pictures (or is a shader still being made)?
//   nextPicture()     (main.js's loop, once a picture)
//   pics              how many pictures there have been
//   chipFree()        may another shader be begun? Not while one's still being made, nor straight after one, if setCap says how far apart ({ apart: pictures }): pace.js keeps those jobs back
//   chipBegun(p)      this shader's been begun without its being seen from here
//   piece(n)          how many bytes to send in one go: n, or what a picture can take if that's less
//   roomy()           the hallway's up and this picture can take more: the next strip needn't wait for another
//   given()           how many things it's ever been handed: the same twice running, and whoever's asking hasn't handed it anything in between
let sh = 0, mb = 0, cap = null, n = 0; export const given = () => n;
export const setCap = (fn) => { cap = fn; };
// (the shaders that are still being made. Asking whether one's done doesn't wait for it, where the browser can say; where it can't, they're given four pictures, or two once the last card's been picked and it's only the door that's being waited for)
let gl0 = null, can = null, out = [], since = 99, begun = null; const DONE = 0x91B1; export const onShader = (fn) => { begun = fn; };
function look() { since++; if (!out.length) return; if (can === null) can = !!gl0.getExtension('KHR_parallel_shader_compile'); const c = cap && cap(), few = c && c.out > 2 ? 2 : 4; out = out.filter(o => { if (++o.n > 150) return false; if (!can) return o.n < few; try { return gl0.getProgramParameter(o.p, DONE) === false; } catch (e) { return false; } }); }
let was = 0; export let pics = 0; export const nextPicture = () => { pics++; was = sh ? 99 : mb; sh = mb = 0; look(); };
export const wasSent = () => was > 0.02 || out.length > 0;
export function chipFree() { const c = cap && cap(); return !c || !c.apart || (!c.no && out.length < (c.out || 1) && since >= c.apart); }
// (one that's begun without going through here: shaderahead.js)
export const chipBegun = (p) => { sh++; since = 0; if (cap && gl0) out.push({ p, n: 0 });      // (gl0: nothing's counted on a strong computer, so there's nobody to ask whether it's done)
  if (begun) begun(); };
export const piece = (n) => { const c = cap && cap(); return c && c.apart ? Math.min(n, Math.max(0.06, c.mb) * 1048576) : n; };
// (behind the hallway, and there's still room in this picture for a bit more)
export const roomy = () => { const c = cap && cap(); return !!(c && c.apart) && !full(); };
export const sent = () => sh > 0 || mb > 0.05;
export function full() { if (!cap || (!sh && !mb)) return false; const c = cap(); return !!c && (sh >= c.sh || mb >= c.mb); }
// (how it's had enough. 'sh': shaders. 'mb': pictures and shapes. false: it hasn't)
export function fullOf() { if (!full()) return false; const c = cap(); return sh >= c.sh ? 'sh' : 'mb'; }
export function countOn(gl) { gl0 = gl; out = [];
  const on = (k, f) => { const real = gl[k]; if (!real) return; gl[k] = function (...a) { n++; f(a); return real.apply(gl, a); }; };
  const size = (s, w, h) => (s ? s.byteLength || (s.width ? s.width * s.height * 4 : 0) : w * h * 4 || 0) / 1048576;
  { const real = gl.linkProgram; gl.linkProgram = function (p) { n++; real.call(gl, p); if (!p.xmAs) chipBegun(p); }; }      // (one that was made ahead costs nothing: shaderahead.js)
  on('bufferData', (a) => { mb += (typeof a[1] === 'number' ? a[1] : (a[1] && a[1].byteLength) || 0) / 1048576; });
  on('texSubImage2D', (a) => { mb += a.length > 7 && !(a[8] && a[8].byteLength) ? a[4] * a[5] * 4 / 1048576 : size(a[a.length - 1], a[4], a[5]); });      // (a strip of a picture's only as big as the strip)
  on('texSubImage3D', (a) => { mb += size(a[10]); });
  on('compressedTexSubImage2D', (a) => { mb += size(a[7]); });
  on('compressedTexSubImage3D', (a) => { mb += size(a[9]); });
}
