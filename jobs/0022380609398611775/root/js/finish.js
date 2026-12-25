// WHAT COLOURED THINGS ARE MADE OF. Most of a room is plain coloured shapes, merged into one draw (geo.js part()): joinery, furniture, handles, chairs. Here each
// shape can also say what it's made of (brushed paint, wood, metal, cloth, glazed or shiny plastic), and that's laid on by where it is, with no picture
// positions, no draw and no material of its own: wood gets grain along its length, paint its brush marks and sheen, metal the room in it, cloth its weave.
//
//   mark(g, kind)              what a shape's made of: kept as the length of its normals (1 = nothing special), so it costs no memory
//   wear(material)             a coloured material that knows how to show them (vcLambert here, and the painted walls': surfaces.js)
//   looks({ colours, inside }) while a house is being built: which colours are what (js/levels/tewkes_looks.js), and crisp box edges rounded off; looks(null) after
//   give(name, picture)        surfaces.js hands over the pictures (assets/surfaces/finish.*, made by tools/surfaces/finish.py) as they come
import * as THREE from 'three';
import { corners } from './levels/twin.js';
import { vcLambert, LOOK } from './geo.js'; import { CLOTHS, through } from './thin.js';

// (joinery and wood: which way its strokes or its grain run)
export const KIND = { plain: 0, paintX: 1, paintY: 2, paintZ: 3, woodX: 4, woodY: 5, woodZ: 6, metal: 7, gloss: 8, cloth: 9, plaster: 10, thin: 11 };      // (thin: cloth the light comes through, thin.js)
const U = { suP: { value: null }, suT: { value: null }, suB: { value: null }, suC: { value: null } }, HOLD = { plaster: 'suP', timber: 'suT', brushed: 'suB', woven: 'suC' };
export function give(name, t) { if (HOLD[name]) U[HOLD[name]].value = t; }
export const ready = () => !!(U.suT.value && U.suB.value && U.suC.value);
export function mark(g, kind) { if (!kind || !g.attributes.normal) return g; const n = g.attributes.normal.array, k = 1 - kind * 0.05; for (let i = 0; i < n.length; i++) n[i] *= k; return g; }

const VERT = `#include <beginnormal_vertex>
      vFin = vec4( position, floor( ( 1.0 - length( normal ) ) * 20.0 + 0.5 ) ); if ( vFin.w > 10.5 ) vFin.w = 9.25;`;      // (a quarter over: thin cloth)
// its picture is laid on flat from the side it faces. q: along x (or z), and up; for a grain or strokes running the other way, turned. The strokes and rolled lines are finer than a
// screen's dots past a few metres (under one part in a hundred of light and dark is left of them there), so from 3 m they fade out and from 4 m they aren't looked up. (A shape's all one thing, so a plain look at its picture knows how far off it is: telling it costs the headset several times as much)
const NORM = `#include <normal_fragment_maps>
      float fiS = 0.0, fiG = 0.0, fiM = 0.0, fiF = 0.0; { vec3 fX = dFdx( vFin.xyz ), fY = dFdy( vFin.xyz ); int k = int( vFin.w + 0.5 );
      if ( k == 8 ) { fiS = 1.6; fiG = 0.93; }
      else if ( k > 0 && k < 11 ) { float fine = saturate( 4.0 - vViewPosition.z ), d = fine; bool brush = k < 4, wood = k > 3 && k < 7; vec3 s = vec3( 0.5 );
        if ( fine > 0.0 || wood || k > 8 ) { vec3 c = abs( cross( fX, fY ) ); bool up = c.y >= max( c.x, c.z ), side = ! up && c.x > c.z; vec2 q = up ? vFin.xz : side ? vFin.zy : vFin.xy; vec3 t = viewMatrix[ side ? 2 : 0 ].xyz, u = viewMatrix[ up ? 2 : 1 ].xyz;
          if ( k < 7 ) { int w = brush ? k : k - 3; if ( w == 2 ? ! up : w == 3 && up ) { q = q.yx; vec3 v = t; t = u; u = v; } }
          if ( wood ) { const vec2 z = vec2( 0.5, 2.0 ); float h = fract( dot( vColor, vec3( 91.7, 57.3, 33.1 ) ) ); s = texture2D( suT, q * z + vec2( h, h * 7.0 ) ).xyz; }
          else if ( k == 9 ) { s = texture2D( suC, q * 4.0 ).xyz; d = 1.0; }
          else if ( k == 10 ) { const float z = 1.0 / 0.6; s = texture2D( suP, q * z ).xyz; d = 1.0; }
          else { float z = brush ? 2.0 : 5.0; s = texture2D( suB, q * z ).xyz; s.z = mix( 0.5, s.z, fine ); if ( ! brush ) d *= 0.35; }
          if ( d > 0.0 ) { s.xy = ( s.xy * 2.0 - 1.0 ) * d; normal = normalize( normal + t * s.x + u * s.y ); } }
        if ( brush ) { diffuseColor.rgb *= 0.985 + 0.03 * s.z; fiS = 0.8; fiG = 0.50 + 0.10 * s.z; }
        else if ( wood ) { float t = s.z * 2.0 - 1.0; diffuseColor.rgb *= exp( t * vec3( 0.50, 0.62, 0.76 ) ); fiS = 0.9; fiG = 0.70 + 0.14 * t; }
        else if ( k == 7 ) { fiS = 1.0; fiG = 0.80 + 0.08 * s.z; fiM = 1.0; }
        else if ( k == 9 ) { diffuseColor.rgb *= 0.87 + 0.26 * s.z; fiF = 0.35; }
        else diffuseColor.rgb *= 0.97 + 0.06 * s.z; } }`;
// the room (or the sky) in it, blurred by how dull it is: a pale ceiling, darker walls, soft windows on every side. As bright as what's falling on it
const SHINE = `
      if ( fiS + fiF > 0.0 ) { float fD = dot( normal, geometryViewDir ), f1 = 1.0 - saturate( fD ), f3 = f1 * f1 * f1;
        if ( fiF > 0.0 ) outgoingLight *= 1.0 + fiF * f3;
        else { const vec3 fW = vec3( 0.3, 0.5, 0.2 ); float fL = dot( outgoingLight, fW ) / max( dot( diffuseColor.rgb, fW ), 0.004 ), fF = f3 * f1 * f1, s = 1.0 - fiG; vec3 r = 2.0 * fD * normal - geometryViewDir;
          float ry = dot( r, viewMatrix[ 1 ].xyz ), i = 1.0 / ( 0.11 + s * 0.47 ), b = saturate( ( ry + 0.1 + s * 0.6 ) / ( 0.55 + s * 1.1 ) ), w = saturate( 1.0 - ( abs( ry - 0.30 ) - 0.13 ) * i ) * saturate( 1.0 - ( abs( abs( dot( r, viewMatrix[ 0 ].xyz ) ) - abs( dot( r, viewMatrix[ 2 ].xyz ) ) * 0.55 ) - 0.10 ) * i );
          vec3 e = mix( vec3( 0.34, 0.30, 0.26 ), vec3( 0.98, 0.95, 0.90 ), b * b * ( 3.0 - 2.0 * b ) ) + vec3( 0.95, 1.0, 1.08 ) * ( w * w * ( 3.0 - 2.0 * w ) * 3.2 / ( 1.0 + s * 7.0 ) );
          outgoingLight = fiM > 0.5 ? outgoingLight * 0.22 + e * fL * mix( diffuseColor.rgb, vec3( 1.0 ), 0.5 * fF ) * 0.95 : outgoingLight * ( 1.0 - 0.3 * fF * fiG ) + e * ( fL * fiS * ( 0.045 + 0.55 * fF * fiG * fiG ) ); } }
      #include <envmap_fragment>`;
export function wear(m) { const was = m.onBeforeCompile && Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') ? m.onBeforeCompile : null;
  m.onBeforeCompile = (sh, r) => { if (was) was(sh, r); Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n  varying vec4 vFin;').replace('#include <beginnormal_vertex>', VERT);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n  varying vec4 vFin; uniform sampler2D suP, suT, suB, suC;').replace('#include <normal_fragment_maps>', NORM).replace('#include <envmap_fragment>', SHINE + through('( vFin.w > 9.1 && vFin.w < 9.4 ? 1.0 : 0.0 )', 0.38)); };
  m.customProgramCacheKey = () => 'finish'; m.userData.solid = true; return m; }      // (solid: it's where it says it is, so it hides what's behind it: occlude.js)
wear(vcLambert);
// a ceiling (flat, and no colours of its own shapes): the same rolled plaster as the walls, laid on by where it is
export function ceiling(m) { m.onBeforeCompile = (sh) => { sh.uniforms.suP = U.suP; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n  varying vec2 vCe;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vCe = position.xz / 0.6;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n  varying vec2 vCe; uniform sampler2D suP;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 s = texture2D( suP, vCe ).xyz; diffuseColor.rgb *= 0.965 + 0.07 * s.z; s.xy = s.xy * 2.0 - 1.0; normal = normalize( normal + ( viewMatrix[ 0 ].xyz * s.x + viewMatrix[ 2 ].xyz * s.y ) * 1.2 ); }`); };
  m.customProgramCacheKey = () => 'finish-ceiling'; return m; }

// ---------------------------------------------------------------- a box with its edges rounded over: r metres. The big faces are flat; the light rolls round the edges
export function eased(w, h, d, r) { const X = w / 2, Y = h / 2, Z = d / 2, P = [], N = [], S = [X, Y, Z];
  const v = (sx, sy, sz, f) => { const s = [sx, sy, sz], p = [0, 0, 0], n = [0, 0, 0]; for (let i = 0; i < 3; i++) p[i] = s[i] * (S[i] - (i === f ? 0 : r)); n[f] = s[f]; return [p, n]; };      // (the corner nearest (sx, sy, sz) of the face looking along f)
  const tri = (a, b, c) => { const [p, q, t] = [a[0], b[0], c[0]], x = (q[1] - p[1]) * (t[2] - p[2]) - (q[2] - p[2]) * (t[1] - p[1]), y = (q[2] - p[2]) * (t[0] - p[0]) - (q[0] - p[0]) * (t[2] - p[2]), z = (q[0] - p[0]) * (t[1] - p[1]) - (q[1] - p[1]) * (t[0] - p[0]); const o = x * (p[0] + q[0] + t[0]) + y * (p[1] + q[1] + t[1]) + z * (p[2] + q[2] + t[2]) > 0 ? [a, b, c] : [a, c, b]; for (const [k, n] of o) { P.push(...k); N.push(...n); } };
  const quad = (a, b, c, e) => { tri(a, b, c); tri(a, c, e); };
  for (let f = 0; f < 3; f++) { const g = (f + 1) % 3, u = (f + 2) % 3, at = (sf, sg, su, on = f) => { const s = [0, 0, 0]; s[f] = sf; s[g] = sg; s[u] = su; return v(s[0], s[1], s[2], on); };
    for (const a of [-1, 1]) { quad(at(a, -1, -1), at(a, 1, -1), at(a, 1, 1), at(a, -1, 1)); for (const b of [-1, 1]) quad(at(a, b, -1), at(a, b, 1), at(a, b, 1, g), at(a, b, -1, g)); } }      // (its faces; the edges between this face and the next)
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) tri(v(a, b, c, 0), v(a, b, c, 1), v(a, b, c, 2));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); return g; }

// a moulding: its outline P (how far off the wall, how high up it) drawn along x from -len/2 to len/2, its ends cut off square, or mitred by m0, m1 (how far each end
// leans in for every metre of height)
export function moulding(P, len, m0 = 0, m1 = 0, o0 = 0, o1 = 0) { const pos = [], nor = [], n = P.length, end = (s, [z, y]) => s < 0 ? -len / 2 + y * m0 - z * o0 : len / 2 - y * m1 + z * o1, soft = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }, face = (i) => { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  for (let i = 0; i < n - 1; i++) { const a = P[i], b = P[i + 1], f = face(i), near = (g) => g[0] * f[0] + g[1] * f[1] > 0.8 ? g : f, na = near(soft(i)), nb = near(soft(i + 1)), A = [end(-1, a), a[1], a[0]], B = [end(1, a), a[1], a[0]], C = [end(1, b), b[1], b[0]], D = [end(-1, b), b[1], b[0]];
    for (const [p, q] of [[A, na], [B, na], [C, nb], [A, na], [C, nb], [D, nb]]) { pos.push(...p); nor.push(0, q[1], q[0]); } }
  for (const s of [-1, 1]) if (!(s < 0 ? m0 || o0 : m1 || o1)) for (let i = 1; i < n - 1; i++) { const T = [P[0], P[i], P[i + 1]]; if (s > 0) T.reverse(); for (const p of T) { pos.push(s * len / 2, p[1], p[0]); nor.push(s, 0, 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3)); g.userData.prof = { n, keep: corners(P), ends: [-1, 1].filter(s => !(s < 0 ? m0 || o0 : m1 || o1)).length, flip: [-1, 1].filter(s => !(s < 0 ? m0 || o0 : m1 || o1)).map(s => s > 0), count: pos.length / 3 }; return g; }

// ---------------------------------------------------------------- while a house is being built
// (everything made inside of(kind, () => { ... }) is made of that, whatever its colour: 'paint', 'wood', 'metal', 'gloss', 'cloth', or '' for nothing special)
export function of(kind, fn) { const was = LOOK.force; LOOK.force = kind; try { return fn(); } finally { LOOK.force = was; } }
const AX = ['X', 'Y', 'Z'], near = (g) => { const p = g.attributes.position; return [p.getX(0), p.getY(0), p.getZ(0)]; };      // (a shape built where it stands has no place of its own given: where its first corner is)
export function looks(o) { if (!o || !ready()) { LOOK.shape = LOOK.cur = null; return; } const { colours, inside, only = false } = o;      // (only: nothing's marked outside, a whole park of other homes)
  const kindOf = (color, w, h, d) => { const c = LOOK.force !== null ? LOOK.force : typeof color === 'number' ? colours[color] : null; if (!c) return 0; if (c === 'paint' || c === 'wood') return KIND[c + AX[w >= h && w >= d ? 0 : h >= d ? 1 : 2]]; return c === 'cloth' && CLOTHS.has(color) ? KIND.thin : KIND[c] || 0; };
  // (a box, before it's put in its place: the same box with its edges rounded, if it's something with edges and near enough to see)
  LOOK.shape = (geo, color, pos) => { const q = geo.parameters; if (globalThis.__looks) globalThis.__looks.push([geo.type, typeof color === 'number' ? color.toString(16).padStart(6, '0') : '-', q ? q.width || q.radiusTop || q.radius || 0 : 0, q ? q.height || 0 : 0, q ? q.depth || q.radiusBottom || 0 : 0, ...pos, (geo.index || geo.attributes.position).count / 3, ((new Error().stack || '').split('\n').slice(3).map(l => (l.match(/(\w+)\.js[^:]*:(\d+)/) || []).slice(1).join(':')).filter(l => !/^(geo|kit|finish)/.test(l))[0] || '')]);
    if (geo.type !== 'BoxGeometry' || LOOK.wall || !kindOf(color, q.width, q.height, q.depth) || !inside(pos)) return geo; const s = [q.width, q.height, q.depth], p = geo.attributes.position; if (Math.abs(p.getX(0) - s[0] / 2) > 1e-5 || Math.abs(p.getY(0) - s[1] / 2) > 1e-5 || Math.abs(p.getZ(0) - s[2] / 2) > 1e-5) return geo;
    const t = [...s].sort((a, b) => a - b); if (t[0] < 0.011 || t[1] < 0.03 || t[2] < 0.09) return geo; const e = eased(s[0], s[1], s[2], Math.min(0.0035, t[0] * 0.22)); e.eased = s; return e; };
  // (and once it's there: what it's made of)
  LOOK.cur = (g, color, geo, rot, pos) => { if (LOOK.wall || only && !inside(pos) && !inside(near(g))) return; let [w, h, d] = geo.eased || [0, 0, 0]; if (!w) { const q = geo.parameters || {}; [w, h, d] = geo.type === 'BoxGeometry' ? [q.width, q.height, q.depth] : /Cylinder/.test(geo.type) ? [Math.max(q.radiusTop, q.radiusBottom) * 2, q.height, Math.max(q.radiusTop, q.radiusBottom) * 2] : [0, 0, 0];
    if (!w) { geo.computeBoundingBox(); const b = geo.boundingBox; w = b.max.x - b.min.x; h = b.max.y - b.min.y; d = b.max.z - b.min.z; } }
    if (Math.abs(Math.sin(rot[1])) > 0.7) [w, d] = [d, w]; if (Math.abs(Math.sin(rot[0])) > 0.7) [h, d] = [d, h]; if (Math.abs(Math.sin(rot[2])) > 0.7) [w, h] = [h, w]; mark(g, kindOf(color, w, h, d)); }; }
