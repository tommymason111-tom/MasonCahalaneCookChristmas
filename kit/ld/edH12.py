exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
s=load('js/xmas/main.js')
i=s.index("async function letIn(w, only = false) {"); j=s.index("\n}\n",i)+3
s=s[:i]+"""async function letIn(w, only = false) {      // (only: just the people)
  const W = w.W, sorry = (what) => { console.warn('the door: open without waiting any longer for ' + what); blackbox.step('late: ' + what); };
  if (!W.without && !await inTime(w.peopleIn.catch(e => console.warn('people', e)), W.alone ? 1500 : 5000)) { sorry('people'); W.leave(); }
  if (only) return; const r = w.ready().catch(e => console.warn('ready', e)); if (!await inTime(r)) { sorry('getting ready'); W.enough = true; await Promise.race([r, sleep(2000)]); } try { sessionStorage.removeItem('xm_rebuilt'); } catch (e) {}
}
// (true: p's done. False: it's not worth waiting for. quick: so long with no more bulbs and nothing coming down is enough)
async function inTime(p, quick = 0) {
  let t = 0, k = 0, at = 0, heard = 0, was = line.came(), end; const ok = await Promise.race([p.then(() => true), new Promise(go => { end = setInterval(() => { if (!APP.away && !document.hidden) t += 250; const n = APP.wait ? APP.wait.k : 0; if (n > k + 0.001) { k = n; at = t; } if (line.came() !== was) { was = line.came(); heard = t; }
    if (t >= 40000 || (t - at >= 5000 && t >= 20000) || (quick && t - Math.max(at, heard) >= quick)) go(false); }, 250); })]); clearInterval(end); return ok;
}
"""+s[j:]
def one(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
one("async function makeWorld(SEL, W) { PM('begun');","async function makeWorld(SEL, W) { PM('begun'); const without = new Promise(r => { W.leave = () => { W.without = true; r(); }; });      // (without: somebody whose files won't come isn't waited for any longer)\n ")
one("    await bringing; await getOn(() => !W.enough, SLICE);","    await Promise.race([bringing, without]); await getOn(() => !W.enough, SLICE);")
save('js/xmas/main.js',s)
