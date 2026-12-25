// THE HOUSE'S WINDOWS, FROM OUTSIDE. You could see straight in through them as if there was nothing there. Stood outside, a window has the sky, the fence and the houses over the road in it as well, faintly
// when you're square on and more and more as you walk past it: from the one small picture of everything out there (roundroom.js), along each dot's own ray. Indoors there's nothing extra worked out at all.
//   dressPanes(scene)      once the house is built, before its shaders are made. The panes are the draw they always were
import * as round from './roundroom.js';
const PANE = [[0xcfe6ff, 0.22], [0xd8ecf4, 0.18]];      // (Tewkes Road's, Sandy Bay's)
export function dressPanes(scene) { const done = new Set(); scene.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) { if (done.has(m) || !m.transparent || m.map || !m.color || !PANE.some(([c, a]) => m.color.getHex() === c && Math.abs(m.opacity - a) < 0.005)) continue; done.add(m); dress(m); } }); return done.size; }
function dress(m) { m.onBeforeCompile = (sh) => { round.give(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPane;').replace('#include <project_vertex>', '#include <project_vertex>\n  vPane = mvPosition.xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPane;\n' + round.SEE).replace('#include <opaque_fragment>', `
  if ( rrC.w > 0.0 ) { vec3 v = normalize( vPane ), n = normalize( cross( dFdx( vPane ), dFdy( vPane ) ) ); float d = dot( v, n ), f = 1.0 - abs( d ), k = 0.09 + 0.65 * f * f * f * f * f, a = 1.0 - ( 1.0 - diffuseColor.a ) * ( 1.0 - k );
    vec3 e = rrSee( ( vPane - viewMatrix[ 3 ].xyz ) * mat3( viewMatrix ), ( v - 2.0 * d * n ) * mat3( viewMatrix ), 0.6 ) * rrC.w; outgoingLight = ( outgoingLight * diffuseColor.a * ( 1.0 - k ) + e * k ) / a; diffuseColor.a = a; }
#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'pane'; m.needsUpdate = true; }
