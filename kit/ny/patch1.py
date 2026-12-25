import re,sys
def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        n=s.count(a)
        if n!=1: print(f,'MATCHES',n,a[:90]); sys.exit(1)
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('js/levels/park_mat.js',[
 ("flat varying float vWorn;\n// the sky over the park as the windows and anything shiny show it: the same colours as the real one, some cloud, and the homes and hedges over the road\n",
  "flat varying float vWorn;\nuniform vec3 uSkyIs; uniform float uDark, uLampsOn;\n// the sky over the park as the windows and anything shiny show it: the same colours as the real one, some cloud, and the homes and hedges over the road. (uSkyIs: as bright as it is just now; uDark, uLampsOn: how much night, and how many lamps are on: nightly.js)\n"),
 ("return 1.6 * mix( c, vec3( 0.95 )","return uSkyIs * 1.6 * mix( c, vec3( 0.95 )"),
 ("return mix( g, c, smoothstep( h - e, h + e, r.y ) ); }`;","return mix( g * uSkyIs, c, smoothstep( h - e, h + e, r.y ) ); }`;"),
 ("vec3 inside = mix( room * 0.55, dress.rgb * ( lit * 0.62 + 0.12 ), dress.a ) * vec3( 0.9, 0.93, 0.91 );",
  "vec3 inside = mix( room * 0.55, dress.rgb * ( lit * 0.62 + 0.12 ), dress.a ) * vec3( 0.9, 0.93, 0.91 );\n    // (once it's dark: somebody's put the light on, each window in its own time and about a third of them not at all; the rest are dark behind the glass)\n    if ( uDark + uLampsOn > 0.0 ) { float on = smoothstep( 0.0, 1.0, ( uLampsOn * 1.04 - fract( vWhat.z * 5.317 + vTint.z * 0.371 ) * 1.5 ) * 25.0 ) * ( 1.0 - dark ); vec3 warm = mix( vec3( 1.0, 0.62, 0.27 ), vec3( 1.0, 0.76, 0.46 ), fract( vWhat.z * 11.7 ) );\n      inside = mix( inside * mix( 1.0, 0.10, uDark ), warm * mix( ( room + 0.10 ) * 1.55 * ( 0.75 + 0.5 * pkUv.y ), dress.rgb * ( 0.40 + 0.55 * pkUv.y ) + 0.03, dress.a ), on ); }"),
 ("vec3( 0.880, 0.905, 0.930 ), 1.0 - exp(","uHazeIs, 1.0 - exp("),
 ("export const haze = (k) => `","export const haze = (k) => `      // (uHazeIs: nightly.js. pale by day, and the evening's own colours after)"),
 ("export function material() {\n","const DIM = { uSkyIs: NIGHT.sky, uDark: NIGHT.night, uLampsOn: NIGHT.lamps }, HAZEIS = { uHazeIs: NIGHT.haze }; export const hazy = (sh) => { Object.assign(sh.uniforms, HAZEIS); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\\nuniform vec3 uHazeIs;'); };\nexport function material() {\n"),
 ("Object.assign(sh.uniforms, U, shade.uniforms);\n    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\\n' + VERT)","Object.assign(sh.uniforms, U, shade.uniforms, DIM); hazy(sh);\n    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\\n' + VERT)"),
 ("'park-13'","'park-14'"),
 ("m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\\n' + FRAG.replace(/^uniform.*$/m, ''))","m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, DIM); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\\n' + FRAG.replace(/^uniform.*$/m, ''))"),
 ("'park-glass-2'","'park-glass-3'"),
])
s=open('js/levels/park_mat.js').read(); s=s.replace("export const haze = (k) => `      // (uHazeIs: nightly.js. pale by day, and the evening's own colours after)","// (uHazeIs: pale by day, and the evening's own colours after: nightly.js)\nexport const haze = (k) => `"); 
i=s.index("import * as THREE from 'three'"); s=s[:i]+"import { NIGHT } from '../nightly.js'; "+s[i:]; open('js/levels/park_mat.js','w').write(s)
sub('js/levels/park_trees.js',[("import { HAZE, CAB } from './park_mat.js';","import { HAZE, CAB, hazy } from './park_mat.js';"),("m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U, shade.uniforms); const field","m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U, shade.uniforms); hazy(sh); const field"),("'park-trees-far-10' : 'park-trees-11'","'park-trees-far-11' : 'park-trees-12'")])
sub('js/skypic.js',[("const was = o.material.map; o.material.map = PIC.value = t; was.dispose();","const was = PIC.value; PIC.value = t; if (o.material.map) o.material.map = t; was.dispose();")])
