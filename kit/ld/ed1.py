p='js/xmas/main.js'; s=open(p).read()
a=s.index("// (every picture a thing's got on, added to a set)\nconst KEYS"); b=s.index("\n",s.index("async function picsAhead(rest)"))+1
block=s[a:b]; s=s[:a]+s[b:]
old_end=block[block.index("// (every picture the house has got on, a thing at a time"):]
new_end='''// (every picture the house has got on, a thing at a time: what's gone already isn't sent again. done: the things there's nothing left of to send)
async function picsAhead(rest, done) { for (const o of scene.children.slice()) { if (done && done.has(o)) continue; const texs = new Set(); let all = true; wearing(o, texs); for (const t of texs) { if (t.isRenderTargetTexture || t.isVideoTexture) continue; if (!(t.version > 0)) { all = false; continue; } const p = renderer.properties.get(t); if (p.__webglTexture && p.__version === t.version) continue; await sendPic(t, rest); if (W.dead) return; if (full()) await rest(); } if (done && all) done.add(o); await step(); } }
'''
block=block.replace(old_end,new_end)
k=s.index("// (THE CHIP STARTS NOW, on a headset's first house")
s=s[:k]+block+s[k:]
def one(o,n):
    global s
    assert s.count(o)==1,(s.count(o),o); s=s.replace(o,n)
one("if (names()) await feed(); } await another(); await sleep(30); } }","if (names()) await feed(); } await step(); for (let i = 0; i < 6 && !warming && !W.dead; i++) await sleep(40); } }")
one("renderer.compile(o, camera, scene); if (full()) await another(); else await step(); if (names()) await feed(); } await step();","renderer.compile(o, camera, scene); if (fullOf() === 'sh') await another(); else if (full()) await feed(); else await step(); if (names()) await feed(); } await step();")
k=s.index("\n",s.index("let warming = false; const AHEADSH"))+1
s=s[:k]+'''// (AND ITS PICTURES, as soon as they're hung up. They used to wait till the whole house was made and its shaders were done: ten seconds at the cards with next to nothing going to the chip, and then a hundred and fifty megabytes of them with the last card
// in. So whatever's stood in the house with a picture on goes up while the rest is being made, a strip a picture of the hallway; and all of it's looked over once more when the house is finished: warmUp)
const PICSUP = !AHEAD || !W.settled ? null : (async () => { const done = new WeakSet(); try { await sleep(0); while (!W.dead) { const last = warming; await picsAhead(feed, last ? null : done); if (last) return; for (let i = 0; i < 8 && !warming && !W.dead; i++) await sleep(50); } } catch (e) { if (!W.dead) console.warn('ahead: pictures', e); } })();
'''+s[k:]
one("PIX = BESIDE ? picsAhead(yieldF).catch(e => { if (!W.dead) console.warn('warm: pictures', e); }) : null;","PIX = BESIDE ? PICSUP : null;")
one("if (PUTBY.size) calmly(() => putBy(() => !W.dead, picture), 200, gone);","if (PUTBY.size) (async () => { while (!gone() && (!inSince || hushed())) await sleep(400); await putBy(() => !W.dead, picture); })();")
one("import { countOn, setCap, full, sent as handed,","import { countOn, setCap, full, fullOf, sent as handed,")
i=s.index("  // (a headset's first house: its pictures begin to go to the chip now, beside the shaders."); j=s.index("\n",i)
s=s[:i]+"  // (a headset's first house: the last look over its pictures (PICSUP), beside the shaders, and its shapes beside those. The shapes used to wait till every picture had gone, and those till every shader was made: each of them alone, with most of every picture of the hallway to spare)"+s[j:]
open(p,'w').write(s)
