B='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/'
p=B+'js/levels/clubpool.js'; s=open(p).read()
a="_b.y += 0.015; const l = _b.sub(_a).length(); if (l > 0.2 && l < 1.15 && _b.dot(_d) > l * 0.55)"; assert s.count(a)==1
s=s.replace(a,"_b.y += 0.015; const down = Math.abs(_b.x) < HA + 0.35 && Math.abs(_b.z) < HB + 0.35 && _b.y > BED - 0.1 && _b.y < BED + 0.28, l = _b.sub(_a).length(); if (l > 0.2 && l < 1.15 && _b.dot(_d) > l * (down ? 0.6 : 0.95))")
s=s.replace("along to your other hand if that's steadying it, or else the way you're pointing","along to your other hand if that's down on the table steadying it (or right by it), or else the way you're pointing")
open(p,'w').write(s)
# the test: a shot with one hand, then the same with the other hand down as a rest
t=open(B+'../../thg/t_clubvr.js').read(); a="    H.right.btn('squeeze', 0); await fr(4); say('let go:'"; assert t.count(a)==1
t=t.replace(a,"""    B.rack(); await fr(3); { const lx = B.x[15], lz = B.z[15]; await GO('left', at(lx, PL.bed + 0.03, lz - 0.2), 20); await GO('right', at(lx, PL.bed + 0.13, lz - 1.42), 30, point(dir(0.3, 0.1, 1))); await fr(8); say('other hand down: cue points', c.dir.toArray().map(v => v.toFixed(2)).join(), 'tip to white', (B.z[15] - (c.at.z + c.dir.z * 1.45)).toFixed(3), 'side', (c.at.x + c.dir.x * 1.45 - B.x[15]).toFixed(3)); const q1 = h.quat.clone(); await GO('right', at(lx, PL.bed + 0.12, lz - 1.05), 12, q1); say('pushed: white at', Math.hypot(B.vx[15], B.vz[15]).toFixed(2), 'z', B.z[15].toFixed(2)); await fr(150); say('white z', B.z[15].toFixed(2)); REST('left'); }
"""+a)
open(B+'../../thg/t_clubvr.js','w').write(t)
