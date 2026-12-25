exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
s=load('js/xmas/steady.js')
def one(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
one("this.choosing ? [1500, 300] : [250, 60]","this.choosing ? [600, 100] : [200, 40]")
one("(after three seconds of moving about it has to be done anyway)","(after half a second and more of moving about it has to be done anyway)")
one("ms = 1100","ms = 600")
one("if (this.late && !this.rested) { this.rested = true; return true; } this.rested = false;","if (this.late && this.moving && this.choosing && t - this.restAt > 150) { this.restAt = t; return true; }")
one("this.late = this.rested = false;","this.late = false; this.restAt = 0;")
save('js/xmas/steady.js',s)
# the names asked for as soon as one's made, on the title page
s=load('js/shaderahead.js')
one("for (const g of going) if (done(g) || performance.now() - g.at > 8000) going.delete(g);","for (const g of going) if (done(g)) { going.delete(g); if (w !== 'in') P.getProgramParameter.call(gl, g.p, 0x8B86); } else if (performance.now() - g.at > 8000) going.delete(g);")
one("(never held up by one that doesn't answer)","(never held up by one that doesn't answer. Done: what it calls its things is asked for now. The browser fetches the lot the first time, which is a wait, and has them by it from then on)")
save('js/shaderahead.js',s)
# the light: on its way to the chip while the house is being built
s=load('js/lightvol.js')
i=s.index("  const pic = new THREE.Texture(d.pic);"); j=s.index("  drop(); S.pic = pic; S.vol = vol;",i)
s=s[:i]+"""  let up; try { up = await sendUp(f, d, step); } catch (e) { f.up = null; throw e; } const { pic, vol } = up; f.up = null; if (F !== f) { pic.dispose(); vol.dispose(); return false; }
"""+s[j:]
one("// put on the chip (step: a breath between the big bits), then faded up\n","""// (its picture and its block, on their way to the chip a strip at a time: sixty megabytes. That's all the chip's asked for, so it can be got on with while the house is still being worked out. ahead(step): begin; use() takes them from there)
function sendUp(f, d, step) { return f.up || (f.up = (async () => { const pic = new THREE.Texture(d.pic); pic.colorSpace = THREE.SRGBColorSpace; pic.flipY = false; pic.generateMipmaps = false; pic.minFilter = pic.magFilter = THREE.LinearFilter; pic.needsUpdate = true; pic.userData.keep = true; const vol = block(d);
  try { if (!step || !await picInStrips(S.r, pic, step, () => 2)) S.r.initTexture(pic); d.pic.close && d.pic.close(); if (step) await step(); await layersIn(S.r, vol, step); } catch (e) { pic.dispose(); vol.dispose(); throw e; } vol.image.data = null; return { pic, vol }; })()); }
export async function ahead(step) { const f = F; if (OFF || !f || !S.r) return; let d; try { d = await f.in; } catch (e) { return; } if (F !== f || f.used || f.up) return; try { await sendUp(f, d, step); } catch (e) { f.up = null; f.lost = true; } }
// put on the chip (step: a breath between the big bits), then faded up
""")
save('js/lightvol.js',s)
