D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/hr/dbg/js/'
def ed(p,L):
    s=open(D+p).read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:80]); s=s.replace(a,b)
    open(D+p,'w').write(s)
rl="(self.__rl=self.__rl||[]).push([performance.now(),%s]);"
ed('xmas/hero/raid.js',[
("const H = this.H; H.shaders(3);","const H = this.H, __l = (n) => { "+rl%"'robots '+n"+" }; __l('begin'); H.shaders(3);"),
("Object.assign(y.SAY, l.RAID);","__l('files'); Object.assign(y.SAY, l.RAID);"),
("Promise.all([F.load(), P.load(), S.load()])","Promise.all([F.load().then(() => __l('F')), P.load().then(() => __l('P')), S.load().then(() => __l('S'))])"),
("this.F = F; this.shots = S; this.P = P; }","this.F = F; this.shots = S; this.P = P; __l('there'); }")])
ed('xmas/hero/hero.js',[
("async ready(o) { const R","async ready(o) { const __n = o.name || (o.children && o.children.map(c => c.name).join('+')), __l = (n) => { "+rl%"'ready '+__n+' '+n"+" }; __l('begin'); const R"),
("if (self.__laps) self.__laps.push([o.name + ' shaders', performance.now()]);","__l('shaders');"),
("if (L.length) await this.shaders(3, '#define USE_BATCHING');","__l('pictures'); if (L.length) await this.shaders(3, '#define USE_BATCHING'); __l('batching');")])
ed('early.js',[
("{ const S = new Map(), Q = T, w = mine(Q, first), next = () => go(Q); if (w) await w;",
  "const __n = o.name || (o.children && o.children.map(c => c.name || c.type).slice(0, 3).join('+')) || o.type, __l = (x) => { (self.__rl = self.__rl || []).push([performance.now(), 'sh:' + __n + ' ' + x]); }; { const S = new Map(), Q = T, w = mine(Q, first), next = () => go(Q); if (w) { __l('waits behind ' + Q.who + ', ' + Q.L.length); await w; } Q.who = __n; __l('has it');"),
("await renderer.compileAsync(o, camera, scene).catch(() => {});\n  // (and what each","__l('asked, now made?'); await renderer.compileAsync(o, camera, scene).catch(() => {}); __l('made');\n  // (and what each")])
# pace: each turn: who asked (from the stack), how long it waited, how long it took
s=open(D+'pace.js').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
r("r.fav = fav; r.no = count++;","r.fav = fav; r.no = count++; r.at = performance.now(); r.st = self.__t0 ? new Error().stack.split('\\n').slice(2, 7).map(x => (x.match(/at (?:async )?([\\w.$ ]+) .*?([\\w]+)\\.js[^:]*:(\\d+)/) || []).slice(1).join('@')).filter(Boolean).join(' < ') : '';")
r("const a = now(); cur = mine = r; r(); await rest();","const a = now(); cur = mine = r; r(); await rest(); if (self.__t0 && now() - self.__t0 < 25000) (self.__tn = self.__tn || []).push([a - self.__t0, a - r.at, now() - a, r.fav ? 1 : 0, r.chip || '', Q.length + L.length, C.length, r.st]);")
r("if (w) await w(); while (w && single() && (owed > 0 || usedIn === shown)) await w();","{ const __a = now(); if (w) await w(); const __b = now(); while (w && single() && (owed > 0 || usedIn === shown)) await w(); if (self.__t0) { const W = self.__w = self.__w || { n: 0, first: 0, owed: 0 }; if (__a - self.__t0 < 12000) { W.n++; W.first += __b - __a; W.owed += now() - __b; } } }")
open(D+'pace.js','w').write(s)
ed('xmas/main.js',[("(awaited() ? 100 : 1300))); i++) await nextFrame();","(awaited() ? 100 : 1300))); i++) { if (self.__t0 && performance.now() - self.__t0 < 12000) { const E = self.__e = self.__e || { late: 0, turning: 0, both: 0 }; E[late() ? turning() ? 'both' : 'late' : 'turning']++; } await nextFrame(); }")])
