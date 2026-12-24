import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
r("if (t === 'dispose' && this.isTexture && !R.tex.has(this.id))","if (t === 'dispose' && this.isRenderTarget && !R.rt.has(this)) { R.rt.add(this); R.rl.push({ v: R.visit, ref: new WeakRef(this), n: this.constructor.name + ' ' + this.width + 'x' + this.height, by: R.short(new Error().stack) }); } if (t === 'dispose' && this.isTexture && !R.tex.has(this.id))")
r("R.tex = new Map();","R.tex = new Map(); R.rt = new WeakSet(); R.rl = [];")
r("R.on.delete(this.id); if (t === 'dispose' && this.isTexture)","R.on.delete(this.id); if (t === 'dispose' && this.isRenderTarget) { R.rt.delete(this); R.rl = R.rl.filter(r => r.ref.deref() !== this); } if (t === 'dispose' && this.isTexture)")
r("return { tl, geo:","const rl = R.rl.filter(r => r.v < R.visit); for (const r of rl) { const k = 'SURFACE ' + (r.ref.deref() ? 'held ' : 'gone ') + r.n + ' | ' + r.by; old[k] = (old[k] || 0) + 1; } return { tl, rl: rl.length, nt: R.tex.size, nr: R.rl.length, geo:")
r("pictures ${c.tl}`","pictures ${c.tl} surfaces ${c.rl} (all noted: ${c.nt} + ${c.nr})`")
r("play = args[2] === 'play';","play = (args[2] || '').includes('play'), extra = args[3] ? '&' + args[3] : '';")
r("{ place, mode: 'roam' });","{ place, mode: 'roam', extra });")
open(p,'w').write(s)
