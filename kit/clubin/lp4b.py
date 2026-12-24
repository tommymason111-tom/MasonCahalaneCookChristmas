B='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/'
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
p=B+'js/levels/clubin.js'; s=open(p).read()
r("if (q.near) q.near.visible = f === 0; if (q.far) q.far.visible = f === 1; }\n  }","if (q.near) q.near.visible = f === 0 && !q.off; if (q.far) q.far.visible = f === 1 && !q.off; }\n  }\n  // what someone making a drink picks up or opens (the tall fridge's doors, the blender, the shaker and what's with it, the ice scoop): work(false) takes it away while there are working ones in its place\n  work(on = true) { this.idle = !on; for (const q of this.pieces) if (q.off !== undefined) { q.off = !on; q.lv = -1; } }")
r("k === 'pool' ? 5.5 :","k === 'pool' ? 5.5 : k === 'work' ? 6 :")
r("q.fine = k === 'room'","if (k === 'work') q.off = !!this.idle; q.fine = k === 'room'")
r("//   solids()                     the same","//   work(on)                     shows or hides what a drink's made with (the fridge's doors, the blender, the shaker, the scoop): someone else has working ones\n//   solids()                     the same")
open(p,'w').write(s)
