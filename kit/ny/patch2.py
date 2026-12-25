import sys
def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        n=s.count(a)
        if n!=1: print(f,'MATCHES',n,a[:90]); sys.exit(1)
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('js/levels/park_mat.js',[("export function material() {\n","""// (the water: the sky in it, and the sun on it, as bright as they are just now)
export const wet = (m) => { Object.assign(m.uniforms, HAZEIS, { uSkyIs: NIGHT.sky }); m.fragmentShader = 'uniform vec3 uHazeIs, uSkyIs;\\n' + m.fragmentShader.replace('vec3 sky = mix(uSkyH, uSkyZ, pow(max(r.y, 0.0), 0.6));', 'vec3 sky = uSkyIs * mix(uSkyH, uSkyZ, pow(max(r.y, 0.0), 0.6));').replace('* uDim;', '* uDim * uSkyIs;').replace('* 2.2 * uGlint;', '* 2.2 * uGlint * uSkyIs;').replace('* calm * min(uGlint, 1.0);', '* calm * min(uGlint, 1.0) * uSkyIs;').replace('#include <fog_fragment>', haze('0.0003')); };
export function material() {
""")])
sub('js/levels/park.js',[("for (const m of this.wet) m.material.fragmentShader = m.material.fragmentShader.replace('#include <fog_fragment>', PM.haze('0.0003'));","for (const m of this.wet) PM.wet(m.material);"),
 ("if (d < 62 && LIT(h.id)","if (d < 62 + 70 * NIGHT.lamps.value && LIT(h.id)"),
 ("import { PHONE } from '../quality.js';","import { PHONE } from '../quality.js'; import { NIGHT } from '../nightly.js';")])
sub('js/levels/park_builds.js',[("  varying vec3 vWp, vWn;\n  vec3 terrace(","  varying vec3 vWp, vWn; uniform vec3 uSkyIs; uniform float uLampsOn;\n  vec3 terrace("),
 ("m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\\nvarying vec3 vWp, vWn;')","m.onBeforeCompile = (sh) => { sh.uniforms.uSkyIs = NIGHT.sky; sh.uniforms.uLampsOn = NIGHT.lamps; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\\nvarying vec3 vWp, vWn;')"),
 ("fr = mix( fr, 0.62, up );","fr = mix( fr, 0.62, up ); mir *= out_ > 0.5 ? uSkyIs : vec3( 1.0 );"),
 ("'outgoingLight = mix( vec3( 0.022, 0.019, 0.017 ), mir, fr );'","'outgoingLight = mix( mix( vec3( 0.022, 0.019, 0.017 ), vec3( 0.86, 0.50, 0.22 ) * ( 0.62 + 0.25 * sin( dot( vWp.xz, vec2( 0.9, 1.3 ) ) ) * sin( vWp.y * 1.7 ) ), smoothstep( 0.35, 0.45, uLampsOn ) ), mir, fr );'"),
 ("'park-windows-3'","'park-windows-4'")])
