// LIGHT THROUGH THINGS. A window blind, a lampshade, a paper chain or a paper hat isn't solid: with the light behind it, it glows. How much light there is behind a thing is known already (lightvol.js has
// what's coming from each of the six ways, everywhere in a room), so it's looked up a hand's breadth the other side of it and let through, tinted by what it's come through. Out of doors it's the low sun.
// No draw, no material and no picture of its own: one more sum in the shaders that are there, only done for what's thin (js/finish.js coloured shapes, js/things.js the modelled ones).
//   CLOTHS          the colours of the cloth that's thin enough (blinds)
//   thinned(id, g)  a modelled thing's shape, its thin parts told apart: their place on the picture moved two pictures up (taken off again in the shader), so nothing's stored for it
//   through(how, k) the sum itself: how (a number in the shader, over nought: it's thin), k: how much gets through
import * as THREE from 'three';
export const CLOTHS = new Set([0xeee6d2, 0xf1ead8, 0xebe2cd, 0xe0d7c1, 0xf2f2f0, 0xf5f5f3, 0xeeeeec, 0xe4e4e1]);
// (what's thin, and from how high up it, for one that's got a solid part)
const ALL = -1e9, THIN = { 'lamp-shade': ALL, 'tl-bedlamp': 0.23, 'tl-pendant': [-0.485, -0.29], 'mosaic-lamp': ALL, 'xd-chain-4': ALL, 'xd-chain-6': ALL, 'xd-cards-a': ALL, 'xd-cards-b': ALL, 'tl-curtain-check': ALL, 'sc-curtain': ALL }; for (let i = 1; i < 6; i++) THIN['xm-crown-' + i] = ALL;
export function thinned(id, g) { const how = THIN[id], U = g.attributes.uv, P = g.attributes.position, I = g.index; if (how === undefined || !U || !I) return g; const [lo, hi] = Array.isArray(how) ? how : [how, 1e9]; if (lo === ALL) { for (let i = 0; i < U.count; i++) U.setY(i, U.getY(i) + 2); return g; }
  // (a piece at a time: whole pieces only, or the picture would be smeared across where they join)
  const n = P.count, up = new Int32Array(n), at = new Map(), find = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }; for (let i = 0; i < n; i++) { const k = `${Math.round(P.getX(i) * 1e4)},${Math.round(P.getY(i) * 1e4)},${Math.round(P.getZ(i) * 1e4)}`; up[i] = i; if (at.has(k)) up[i] = at.get(k); else at.set(k, i); }
  for (let t = 0; t < I.count; t += 3) { const a = find(I.getX(t)); for (let j = 1; j < 3; j++) { const b = find(I.getX(t + j)); if (b !== a) up[b] = a; } } const y0 = new Float32Array(n).fill(1e9), y1 = new Float32Array(n).fill(-1e9); for (let i = 0; i < n; i++) { const r = find(i), y = P.getY(i); if (y < y0[r]) y0[r] = y; if (y > y1[r]) y1[r] = y; }
  for (let i = 0; i < n; i++) { const r = find(i); if (y0[r] >= lo && y1[r] <= hi) U.setY(i, U.getY(i) + 2); } return g; }
export const through = (how, k) => `
#ifdef XM_LIGHT
  if ( ${how} > 0.0 ) { mat3 tT = transpose( mat3( viewMatrix ) ); vec3 tN = - ( tT * nonPerturbedNormal ), tQ = ( tT * ( - vViewPosition - viewMatrix[ 3 ].xyz ) + tN * 0.10 - xmA.xyz ) * xmB.xyz, tC = diffuseColor.rgb * mix( vec3( 1.0 ), diffuseColor.rgb, 0.4 ) * ( ${how} * ${k.toFixed(3)} * RECIPROCAL_PI );
    if ( xmA.w > 0.0 && all( lessThan( abs( tQ - 0.5 ), vec3( 0.5 ) ) ) ) { vec3 w = tN * tN, s = vec3( 0.0 ); w *= step( 0.06, w ); if ( w.x > 0.0 ) s += w.x * xmFrom( tQ, tN.x < 0.0 ? 1.0 : 0.0 ).rgb; if ( w.y > 0.0 ) s += w.y * xmFrom( tQ, tN.y < 0.0 ? 3.0 : 2.0 ).rgb; if ( w.z > 0.0 ) s += w.z * xmFrom( tQ, tN.z < 0.0 ? 5.0 : 4.0 ).rgb;
      outgoingLight += tC * s * ( xmC.x * xmA.w / ( w.x + w.y + w.z ) ); }
#if NUM_DIR_LIGHTS > 0
    else if ( xmE.w > 0.0 ) outgoingLight += tC * directionalLights[ 0 ].color * saturate( - dot( nonPerturbedNormal, directionalLights[ 0 ].direction ) );
#endif
  }
#endif
`;
