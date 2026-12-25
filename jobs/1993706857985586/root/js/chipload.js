// HOW MUCH THE GRAPHICS CHIP'S BEEN HANDED SINCE THE LAST PICTURE (a headset: a house got ready behind the hallway)
//
// The page hands the chip a shader, a picture or a shape in next to no time and carries on, so by the page's clock it's free. The
// chip gets through them one after another, though, and the next picture waits behind them all: fifteen shaders at once is a stop,
// however quick the page was. So what's handed over is counted, and step() (pace.js) and the loops that send things stop for the
// next picture once it's had enough for one.
//   countOn(gl)       starts counting what goes through this one
//   setCap(fn)        fn() says how much is enough for one picture ({ sh: shaders, mb: megabytes }), or null: as much as you like
//   full()            has it had enough?
//   sent()            has it been handed anything since the last picture?
//   nextPicture()     (main.js's loop, once a picture)
let sh = 0, mb = 0, cap = null;
export const setCap = (fn) => { cap = fn; };
export const nextPicture = () => { sh = mb = 0; };
export const sent = () => sh > 0 || mb > 0.05;
export function full() { if (!cap || (!sh && !mb)) return false; const c = cap(); return !!c && (sh >= c.sh || mb >= c.mb); }
export function countOn(gl) {
  const on = (n, f) => { const real = gl[n]; if (!real) return; gl[n] = function (...a) { f(a); return real.apply(gl, a); }; };
  const size = (s, w, h) => (s ? s.byteLength || (s.width ? s.width * s.height * 4 : 0) : w * h * 4 || 0) / 1048576;
  on('linkProgram', () => { sh++; });
  on('bufferData', (a) => { mb += (typeof a[1] === 'number' ? a[1] : (a[1] && a[1].byteLength) || 0) / 1048576; });
  on('texSubImage2D', (a) => { mb += size(a[a.length - 1], a[4], a[5]); });
  on('texSubImage3D', (a) => { mb += size(a[10]); });
  on('compressedTexSubImage2D', (a) => { mb += size(a[7]); });
  on('compressedTexSubImage3D', (a) => { mb += size(a[9]); });
}
