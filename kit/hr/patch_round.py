import re,sys
D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/js/xmas/'
def ed(f, L):
    p=D+f; s=open(p,encoding='utf8').read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('hero/round.js',[
 ("if (hot < 0 && !this.aimed(pt.side))","if (hot < 0) for (const S of SIDES) { const X = controllerOf(S); if (X && X.data && X.data.hand) { const i = pt.ray(X, P.things, _p); if (i >= 0) hot = i; } } if (hot < 0 && !this.aimed(pt.side))"),
 ("P.card.material.opacity = q;","P.card.material.opacity = q; for (const t of P.things) t.no.material.opacity = q;"),
])
ed('hero/raid.js',[
 ("this.mid(M, _a); if (how !== 'smash') this.noise(M, 'wreck'","this.mid(M, _a); if (this.round) this.round.beat(M, how, _a); if (how !== 'smash') this.noise(M, 'wreck'"),
 ("//   R.hurt(amount 0 to 1, from)","//   R.round  round.js: the clock and the score. Told beat(M, how, at) from done(); it sets R.wait and R.wave itself, just before update (nothing comes till it's \"go\", then 5 to 8 s between them), and calls away() when time's up\n//   R.hurt(amount 0 to 1, from)"),
])
ed('hero/raid_powers.js',[
 ("if (o && o.alive && this.live(o)) { this.punch(o,","if (o && o.alive && this.live(o)) { this.mind(o).mated = this.R.t; this.punch(o,"),
])
ed('hero/hero.js',[
 ("import { Raid, RIP, LAUNCH } from './raid.js';","import { Raid, RIP, LAUNCH } from './raid.js'; import { Round } from './round.js';"),
 ("//   H.fx        fx.js:","//   H.round     round.js: two and a half minutes on the clock with them after him, and his score at the end\n//   H.fx        fx.js:"),
 ("this.raid = new Raid(this);\n","this.raid = new Raid(this); this.round = new Round(this);\n"),
 ("await this.card.pics.ahead(id, M[id].info.moves); } this.warmed = 'done';","await this.card.pics.ahead(id, M[id].info.moves); } if (this.xr) await this.round.ready(); this.warmed = 'done';"),
 ("if (!quick) this.guard(this.raid, 'stop', this.dead || this.calm || this.g.modeId !== 'roam');","if (!quick) { this.guard(this.raid, 'stop', this.dead || this.calm || this.g.modeId !== 'roam'); this.guard(this.round, 'clear'); }"),
 ("this.guard(this.trunk, 'update', dt); this.guard(this.raid, 'update', dt);","this.guard(this.trunk, 'update', dt); this.guard(this.round, 'update', dt); this.guard(this.raid, 'update', dt);"),
 ("if (r.handedness === 'right' && this.g.wrist && this.g.wrist.finger) return true; if (!this.on","if (r.handedness === 'right' && this.g.wrist && this.g.wrist.finger) return true; if (this.guard(this.round, 'pressed', r, k)) return true; if (!this.on"),
 ("clear() { this.off(); this.raid.clear(); }","clear() { this.off(); this.raid.clear(); this.round.clear(); }"),
 ("this.body.done(); this.raid.dispose();","this.body.done(); this.round.dispose(); this.raid.dispose();"),
])
ed('hero/card.js',[
 ("if (H.busy) s += 7","if (H.round) s = (s * 31 + H.round.v) % 1000003; if (H.busy) s += 7"),
 ("    if (!this.up) { this.up = true;","    // (a round on: the clock and the score are on the watch itself, in place of his badge: round.js)\n    const face = (H.round && H.round.face) || this.pics.badge(H.on) || null; if (face !== this.face) { this.face = face; this.up = false; }\n    if (!this.up) { this.up = true;"),
 ("mark: this.pics.badge(H.on) || null,","mark: face,"),
 ("const R = H.raid; this.sheet(g, w, tall); this.right = R ? 66 : 0; this.head(g, w, W.name, H.on); this.right = 0;","const R = H.raid, Q = H.round && H.round.showing ? H.round : null, pw = Q ? 50 : 63; this.sheet(g, w, tall); this.right = R ? pw + 3 : 0; this.head(g, w, Q ? '' : W.name, H.on); if (Q) Q.head(g, 36, w - 36 - pw - 13); this.right = 0;"),
 ("this.pill(g, w - 72, 7.6, 63, 14, !R.on","this.pill(g, w - 9 - pw, 7.6, pw, 14, !R.on"),
 (": R.left > 0 ? `${R.others ? 'Bad guys' : 'Robots'}: ${R.left} left`",": R.left > 0 ? Q ? `${R.left} left` : `${R.others ? 'Bad guys' : 'Robots'}: ${R.left} left`"),
])
ed('hero/lines.js',[])
p=D+'hero/lines.js'; s=open(p,encoding='utf8').read()
new='''  // time's up (round.js): and when it's his best yet
  'round.end': { gap: 5, me: ["Time! Did somebody write that down?", "Two and a half minutes. That's shorter than my lunch.", "Phew. And I thought PE was hard work.", "And breathe. Who's got the biscuits?"], see: { joan: ["Time's up, darling! Come and have a biscuit, you've earned it.", "Well done, darling! Sit yourself down."], lisa: ["That's time, Jim! Drink some water."], karen: ["Time! Lovely work. Now, who's sweeping that up?"], paul: ["Two and a half minutes, and it didn't cost a penny!"], tommy: ["TIME! Same again! Same again!"], charli: ["That's time! And nobody needs a form."], sophie: ["Time! I got most of that on video."], michael: ["That's time, Jim! Nice and prompt!"] } },
  'round.best': { gap: 5, me: ["New best! I'm telling the WHOLE school.", "That's my best ever! Somebody ring somebody!", "New best. I'd like that on the fridge, please."], see: { joan: ["Your best one yet! I knew you would, darling."], lisa: ["New best! That's my boy!"], karen: ["Your best yet, love! And hardly any mess."], paul: ["A new record! Get that written on something!"], tommy: ["NEW RECORD! I was HERE for it!"], charli: ["A new best! I'm so proud. I only looked away twice."], sophie: ["New best? Right, THAT'S going in the group chat."], michael: ["New record! First class, Jim! First class!"] } },
'''
i=s.index('\n};\n'); s=s[:i+1]+new+s[i+1:]; open(p,'w',encoding='utf8').write(s)
ed('main.js',[("function setPaused(on) { paused = on;","function setPaused(on) { paused = on; if (hero && hero.round) hero.round.paused(on);")])
