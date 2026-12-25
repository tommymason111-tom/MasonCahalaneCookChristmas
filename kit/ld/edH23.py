exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
def one(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
s=load('js/pace.js')
i=s.index("const turns = async () => {"); j=s.index("export function setPace",i)
s=s[:i]+"""const turns = async () => { going = true; try { while (Q.length || C.length) { const w = next || (play && play()); if (w) await w(); t0 = seg = now(); const all = Q.splice(0), chip = [...(!w || chipFree() ? C.splice(0) : []), ...all.filter(r => r.chip)], sums = all.filter(r => !r.chip), L = passed ? [...sums, ...chip] : [...chip, ...sums]; passed = false;
  const over = []; while (L.length) { const r = L.shift(); if (r.chip === 'mb' && w && fullOf() === 'mb') { over.push(r); continue; } r(); await rest(); if (now() - t0 >= most()) break; } spent += now() - t0; L.unshift(...over);
  if (L.length) { C.unshift(...L.filter(r => r.chip === 'sh')); Q.unshift(...L.filter(r => r.chip !== 'sh')); passed = L.some(r => !r.chip); } } } finally { going = false; } };
"""+s[j:]
save('js/pace.js',s)
s=load('js/xmas/main.js')
one("else if (waiting()) await breath(); if (k >= FL","else if (waiting() && APP.wait.steady.moving) await breath(); if (k >= FL")
one("(k + 1) / REHEARSE); await breath(); } }","(k + 1) / REHEARSE); await (waiting() && (APP.wait.choosing || APP.wait.steady.moving) ? breath() : nextFrame()); } }")
one("All of them, if you're still choosing a card)","All of them, if you're moving about)")
save('js/xmas/main.js',s)
