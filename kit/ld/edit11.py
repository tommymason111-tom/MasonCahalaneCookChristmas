exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
p='js/xmas/main.js'; s=load(p)
# names(): up by the shader kinds, before anybody uses it
i=s.index("const asked = new WeakSet(), names = "); j=s.index("return left; },",i)+len("return left; },")
body=s[i:j]; s=s[:i]+"const "+s[j:].lstrip()
a="// (THE CHIP STARTS NOW, on a headset's first house:"; assert s.count(a)==1
s=s.replace(a,"""// (what a shader calls its things: the first draw asks, one question at a time, each waiting for an answer. Asked here once it's built, one shader's at a time. True: there's more to ask, or one not built yet)
"""+body.rstrip(',')+""";
// (something stood off to the side has its shaders built: all listed at once and left to it; or, with the hallway up, one, and the next once that's done and there's room for it: steady.js)
async function shadersFor(top) {
  if (!waiting() || !renderer.xr.isPresenting) return renderer.compileAsync(top, camera, scene);
  for (const o of top.children.slice().flatMap(kindsIn(new Set()))) { if (W.dead) return; renderer.compile(o, camera, scene); if (full()) await another(); else await step(); }
  for (let i = 0; i < 400 && await names(); i++) await another();
}
"""+a)
n=s.count("renderer.compileAsync(stage, camera, scene)"); assert n==3,n
s=s.replace("renderer.compileAsync(stage, camera, scene)","shadersFor(stage)")
save(p,s)
