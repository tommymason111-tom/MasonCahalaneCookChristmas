const own = Math.hypot;
function two(x, y) { const a = Math.abs(x), b = Math.abs(y), m = a > b ? a : b; if (!(m > 0 && m < Infinity && a + b === a + b)) return own(x, y);
  const p = a / m, q = b / m, s = p * p; return Math.sqrt(s + q * q) * m; }
function three(x, y, z) { const a = Math.abs(x), b = Math.abs(y), c = Math.abs(z); let m = a > b ? a : b; if (c > m) m = c; if (!(m > 0 && m < Infinity && a + b + c === a + b + c)) return own(x, y, z);
  const p = a / m, q = b / m, r = c / m, s = p * p, y1 = q * q, t = s + y1; return Math.sqrt(t + (r * r - ((t - s) - y1))) * m; }
function hypot(x, y, z) { const n = arguments.length; return n === 2 ? two(x, y) : n === 3 ? three(x, y, z) : own.apply(Math, arguments); }
if (globalThis.HY !== 'old') Math.hypot = hypot;
