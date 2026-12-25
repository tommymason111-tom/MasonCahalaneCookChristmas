f='js/xmas/decor_look.js'; t=open(f).read()
def sub(a,b):
    global t; assert t.count(a)==1,(t.count(a),a[:80]); t=t.replace(a,b)
sub("//   paint({ seen, uniforms, end })        the shader. seen: what a shiny thing sees (a function in its language), end: what's done to the colour last","//   paint({ seen, uniforms, end })        the shader. seen: what a shiny thing sees (a function in its language), end: what's done to the colour last (tail: and after it's been made ready for the screen), lit: what's lit from inside")
sub("(whoever wants it, holds it; it goes when the last has let go)","(whoever wants it, holds it; it goes when the last has let go. paint() holds it too)") if "paint() holds it too" not in t and "letGo()" in t else None
sub("else c = vT.rgb * vG.x * 2.0 * ( 0.8 - 0.3 * dot( N, V ) ); }","else c = LIT; }")
sub("  gl_FragColor = vec4( c, a );\n  #include <colorspace_fragment>\n}`;\nexport async function paint({ light, seen, end, uniforms = {}, defs = '' }) {","  gl_FragColor = vec4( c, a );\n  TAIL\n}`;\nexport async function paint({ light, seen, end, uniforms = {}, defs = '', lit = 'vT.rgb * vG.x * 2.0 * ( 0.8 - 0.3 * dot( N, V ) )', tail = '#include <colorspace_fragment>', toned = false }) {")
sub("toneMapped: false, vertexShader: defs + VERT","toneMapped: toned, vertexShader: defs + VERT")
sub(".replace('SEEN', seen).replace('END', end),",".replace('SEEN', seen).replace('LIT', lit).replace('END', end).replace('TAIL', tail),")
open(f,'w').write(t)
f='js/xmas/club_deck.js'; t=open(f).read()
i=t.index("//   TAKEN "); j=t.index("//   MISTLETOE"); t=t[:i]+"// (the floor it stands on is in the file: solids [x, z, wide, deep, ry, how high], kept with levels/clubin.js's own solid things, so nobody walks through them; Father Christmas's chair can be sat in)\n"+t[j:]
open(f,'w').write(t)
