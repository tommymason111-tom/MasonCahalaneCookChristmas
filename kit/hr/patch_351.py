R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/js/'
def ed(p,L):
    s=open(R+p,encoding='utf8').read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(R+p,'w',encoding='utf8').write(s)
ed('xmas/hud.js',[
 ("  tip(id, o, secs = 5) { const b =","  tip(id, o, secs = 5) { if (this.held) { this.kept = [id, o, secs]; return; } const b ="),
 ("  toast(text, secs = 3) { if (this.vr)","""  // (a superhero round's on, hero/round.js: the house's own hints and tips wait till it's over, then the last one's shown. fight(): what the round itself has to say, which is let through)
  hold(on, drop = false) { if (this.held === on) return; this.held = on; const k = this.kept; this.kept = null; if (on) { clearTimeout(this._tt); $('#hud-toast').classList.remove('on'); } else if (k && !drop) this.tip(...k); }
  fight(text, secs) { const h = this.held; this.held = false; this.toast(text, secs); this.held = h; }
  toast(text, secs = 3) { if (this.held) return; if (this.vr)"""),
 ("    this.me = me;\n","    this.me = me; this.held = false; this.kept = null;\n"),
])
ed('touch.js',[
 ("    hint(txt) { hint.textContent = mine(txt);","    // (not in the middle of a superhero round: hero/round.js)\n    hush(on) { hushed = on; if (on) hint.classList.remove('on'); },\n    hint(txt) { if (hushed) return; hint.textContent = mine(txt);"),
 ("  return {\n    show(on) { root.classList.toggle('on', on); },","  let hushed = false; return {\n    show(on) { root.classList.toggle('on', on); },"),
])
ed('xmas/teddyplay.js',[("  tell(key, text, secs = 5) { if (this.told.has(key) ||","  tell(key, text, secs = 5) { if (this.g.hud && this.g.hud.held || this.told.has(key) ||")])
ed('xmas/hero/round.js',[
 ("  fresh(st) { this.st = st;","  // (the house's own hints and tips wait while the clock's running, and till the board's put away: hud.js, touch.js)\n  hush(on, gone = false) { const h = this.H.o.hud, t = this.H.o.touch; if (h && h.hold) h.hold(on, gone); if (t && t.hush) t.hush(on); }\n  fresh(st) { this.st = st; this.hush(st === 'run');"),
 ("  dispose() { this.shut(); this.st = 'off';","  dispose() { this.shut(); this.hush(false, true); this.st = 'off';"),
])
