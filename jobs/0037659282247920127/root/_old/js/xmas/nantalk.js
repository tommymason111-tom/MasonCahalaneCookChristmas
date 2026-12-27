// TALK TO NAN: walk up to her in Free Roam, look at her, and talk. She answers out loud, making it up as she goes along. Both houses, on everything.
//
// HOW: near her and looking at her for a moment, she stops what she's doing, turns to you, the ear comes up beside her head, and a line's opened to an
// ElevenLabs agent (its brief, voice and limits are in Tommy's ElevenLabs account: "Nan (Christmas Day game, test page)"). What you say goes up as you say
// it; what she says comes back as sound, played from where she's stood, with her bubble, her mouth and her hands going as they do for any line.
// It's a line of its own, not one of the written ones: voices.js still never makes a voice on the fly.
//   the ear      green: the mic's live (faint: it's open, and the line's still being got). Gone: it's shut (or, on the floor or in your arms, hearing nothing), and nothing's being sent
// NOTHING TO PRESS (the owner): you just talk. B on the right controller (B or T on a keyboard, or the label by her on a phone) only turns her ears off and on, for a noisy room.
// The browser has to be told yes to the microphone first, once (nanmic.js): on a phone or a computer that's asked when you first press "Talk to Nan" by her, never before.
// KNOCK HER OVER (or pick her up, or throw her) and she's still on the line: she's told what's happened ([GAME] ...) and says something about it, in her own voice, and she's listening
// again the moment she's up. Hit her when you weren't talking and she gets up, says something, and then she's listening. Her written lines for being hit have no voice: they're not used here.
// It ends when you walk off, look away for a few seconds, say nothing for a while, pause, take the headset off, go to the menu, or after five minutes. The cost is by the
// minute the line's open, so it's never left open. While she's talking the mic's sent as silence, or she'd hear herself out of the headset and answer that.
// CAN'T GET THROUGH (no internet, or the day's talks used up)? She says one of her ordinary lines, and it's not tried again for a while. Nobody's told anything's gone wrong.
// ONE VOICE AT A TIME: while she's on the line none of her written lines are said (one that matters is kept for just after).
// NO LAG: this is fetched the first time you're near her, and the ear and the label are made then, not when the line opens; the mic's sound is seen to on the sound's own thread, and
// hers is unpacked a bit to a picture. Nothing's kept when a talk's over: the sound, the line and what was said all go.
// No key in here: the agent only answers this game's own web address, so many chats a day, and there's nothing else in the account it can reach.
import * as THREE from 'three';
import { audioCtx, chatBus, turnDown, HEAR_RANGE } from '../audio.js';
import { Character } from '../character.js';
import { Mic, line, other, state, allowed, ask, pending, certain, wanted, want, refused, resting, rest, ready, titleNote, askedYet, askedNow } from './nanmic.js';

const NEAR = 1.9, FAR = 3.2, LOOK = 0.9, AWAY = 0.45, DWELL = 0.8, MOST = 300, TAIL = 0.35, BIT = 32000;      // (metres, how squarely you're looking at her, seconds. BIT: how much of her voice is unpacked in one go, three quarters of a second of it)
const SILENCE = 'A'.repeat(4267) + '=';      // (a tenth of a second of nothing: 3200 noughts)
const LOUD = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) ? 2.4 : 1.6;      // (an iPhone turns everything down while its microphone's open)
const WHO = { tommy: ['Tommy', 'Tommy is your grandson.'], charli: ['Charli', 'Charli is your granddaughter.'], karen: ['Karen', 'Karen is your daughter.'], paul: ['Paul', "Paul is your son-in-law, Karen's husband."],
  lisa: ['Lisa', 'Lisa is your daughter.'], michael: ['Michael', "Michael is your son-in-law, Lisa's husband."], sophie: ['Sophie', 'Sophie is your granddaughter.'], jimmy: ['Jimmy', 'Jimmy is your grandson.'] };
const HELLO = ['Hello, NAME, darling! Merry Christmas!', 'There you are, NAME!', 'Hello, NAME, my love!', 'NAME, my darling! Come here.'];
const AGAIN = ['Yes, darling?', 'Go on, love.', 'Hello again, darling!', 'What was that, my love?'];
const HURT = ['Ooh! What was that for, love?', 'Ooh! Careful, darling!', 'Be gentle with your Nan!', 'I\'m up, I\'m up!'];
// (the same, for the other voice (nanmic.js): calm and flat. A shout in the writing is a shout in the voice)
const CALM = { hello: ['Hello, NAME.', 'There you are, NAME.', 'Hello, love. Merry Christmas.', 'Come in, NAME, mind the step.'], again: ['Yes, love.', 'Go on, then.', 'Hello again.', 'What was that, love?'], hurt: ['Oi, what was that for.', 'Careful, love.', 'Be gentle with your nan.', "I'm up, I'm up."] };
// (what her own lines are for, and how she's told about it)
const KNOCK = { hit: 'The player has just knocked into you. You are fine and back on your feet.', slap: 'The player has just given you a slap. You are fine.', vegHit: 'The player has just thrown food at you. You are fine.', grabbed: 'The player has just picked you up and is carrying you about.', launched: 'The player has just thrown you through the air.' }, IDLE = /^(chatter|greet)$/;
const pick = (a) => a[Math.floor(Math.random() * a.length)], _h = new THREE.Vector3(), _d = new THREE.Vector3(), now = () => performance.now() / 1000;
const b64 = (buf) => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
let bad = 0;      // (how many times running the line couldn't be had)
// the label by her on a phone or a computer: what's going on, and what to press the first time
const LOOKS = `#nan-chip { position: fixed; left: 0; top: 0; z-index: 5; display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 16px; border-radius: 22px; border: 2px solid rgba(255,255,255,0.8); color: #fff; font: 900 15px/1 var(--fh, sans-serif); white-space: nowrap; text-shadow: 0 1px 2px rgba(0,0,0,0.5); background: linear-gradient(180deg, rgba(255,255,255,0.22), rgba(255,255,255,0) 55%), rgba(20,34,60,0.92); box-shadow: 0 6px 16px rgba(0,0,0,0.35); touch-action: manipulation; will-change: transform; }
#nan-chip[hidden], body.paused #nan-chip, body.in-vr #nan-chip, body:not(.playing) #nan-chip { display: none; } #nan-chip.ask { background: linear-gradient(180deg, rgba(255,255,255,0.28), rgba(255,255,255,0) 55%), rgba(31,138,98,0.95); } #nan-chip.on { background: linear-gradient(180deg, rgba(255,255,255,0.22), rgba(255,255,255,0) 55%), rgba(24,120,68,0.92); border-color: rgba(255,255,255,0.45); }
#nan-chip kbd { display: none; font: 800 12px/1 var(--fh, sans-serif); padding: 3px 7px; border-radius: 6px; background: rgba(0,0,0,0.3); } body.keys #nan-chip.ask kbd { display: inline-block; }`;

export class NanTalk {
  constructor(g) {
    this.g = g; this.st = 'off'; this.dwell = 0; this.awayT = 0; this.wait = 0; this.seen = now(); this.met = false; this.loud = 0; this.bWas = true; this.on = wanted(); this.told = false; this.log = []; this.q = []; this.qi = this.qs = 0; this.own = 0; this.lookT = this.askT = 0; this.able = this.clear = false;
    this.g.talk = this; allowed(); this.todo = [() => this.makeEar(), () => { try { g.renderer.initTexture(this.ear.material.map); } catch (e) {} }]; if (!g.renderer.xr.isPresenting) this.todo.push(() => this.makeChip());      // (a piece a picture, so walking up to her never costs one)
    this.hid = () => { if (document.hidden) this.end('hidden'); }; document.addEventListener('visibilitychange', this.hid); addEventListener('pagehide', this.hid2 = () => this.end('gone'));
    this.key = (e) => { if ((e.code === 'KeyB' || e.code === 'KeyT') && !e.repeat && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '') && this.close && !document.body.classList.contains('paused')) this.toggle(); }; addEventListener('keydown', this.key);
    this.ears = () => { this.on = wanted(); if (!this.on) this.end('switched off'); }; addEventListener('xm-nanears', this.ears);      // (Settings)
    this.size = () => { this.W = innerWidth; this.H = innerHeight; }; this.size(); addEventListener('resize', this.size);
    // (come out of the headset because she couldn't hear you: here's the question)
    this.out = () => { if (this.told === 'xr') setTimeout(() => { if (!this.dead && state() === 'ask') titleNote(pending()); }, 500); }; g.renderer.xr.addEventListener('sessionend', this.out);
  }
  get ok() { return state(); }      // (asked each time: a house is often built before the browser's been told yes)
  nan() { const c = this.g.who('joan'); return c && c.rag && c.rag.mesh && c.rag.group.visible ? c : null; }

  update(dt) {
    this.seen = now(); if (this.wait > 0) this.wait -= dt; if (this.todo.length) { this.todo.shift()(); return; }
    const c = this.nan(), p = this.g.player, off = this.st === 'off'; if (this.owed && c && !this.c && c.life && c.life.k === 'none' && !c.active) { c.active = true; this.owed = false; }
    if (!c || this.g.modeId !== 'roam' || p.drive || (this.g.dream && this.g.dream.on)) { if (!off) this.end('no nan'); this.close = false; this.chip(c); return; }
    if (off && Math.abs(c.rag.root.x - p.head.x) + Math.abs(c.rag.root.z - p.head.z) > 13) { this.close = false; this.flat = 99; this.chip(c); return; }      // (nowhere near her)
    c.headPos(_h); _d.copy(_h).sub(p.head); const flat = Math.hypot(_d.x, _d.z), far = _d.length(), look = far > 1e-3 ? _d.dot(p.fwd) / far : 0;
    this.close = flat < 4 && Math.abs(_d.y) < 1.7; this.look = look;
    const xr = this.g.renderer.xr.isPresenting; if (xr) this.press();
    this.flat = flat; this.voice(c); if ((this.lookT -= dt) <= 0) { this.lookT = 0.4; this.sort(off); }
    const fit = this.fit = c.rag.mode === 'anim' && !c.down, hurt = this.hurt && now() - this.hurt < 14; if (this.kept && off && fit) this.after(c);
    if (off) {
      const free = this.able && fit && !(c.life && c.life.k === 'fight') && !this.held(p) && now() - this.own > 1.6;      // (own: she's in the middle of one of her written lines)
      // (she's just been knocked about, and she's up: she has something to say about it, wherever you're looking)
      if (free && hurt && flat < 9 && this.wait <= 1.5) { this.hurt = 0; this.dwell = 0; this.begin(c, pick(other() ? CALM.hurt : HURT)); }
      else if (!(free && flat < NEAR && look > LOOK)) { this.dwell = 0; if (look < 0.8 || flat > NEAR + 0.2) { this.fresh = true; this.askT = 0; } else if (xr && !this.told && this.on && fit && flat < NEAR && look > LOOK && state() === 'ask' && !this.held(p) && (this.askT += dt) > DWELL) { this.askT = 0; if (this.sees()) this.askXR(); } }
      else if (!this.fresh && Math.hypot(p.head.x - this.atX, p.head.z - this.atZ) > 0.35) this.fresh = true;
      else if (this.fresh !== false && this.wait <= 0 && (this.dwell += dt) > DWELL) { if (this.sees()) { this.dwell = 0; this.begin(c); } else this.dwell = DWELL - 0.4; }
    } else if (!fit) this.floored(c, dt);
    else {
      if (this.floor) { this.floor = false; this.sat = false; if (this.mic) this.mic.hush(false); this.take(c); this.grace = 7; if (flat < 9) this.react('hit'); }
      this.t += dt; if (this.grace > 0) this.grace -= dt; const mine = this.sat || (c.life && c.life.k === 'nantalk');
      this.awayT = look < AWAY ? this.awayT + dt : 0;
      if (!mine) this.end('busy'); else if (!(this.grace > 0) && (flat > FAR || this.awayT > 4)) this.end('left'); else if (this.t > MOST) this.end('long'); else this.hold(c, p, dt);
    }
    if (this.q.length) this.pump();
    this.show(c, xr); this.chip(c);
  }
  held(p) { for (const h of p.hands || []) if (h.heldPart) return true; return !!(p.flatHolder && p.flatHolder.heldPart); }
  // (a few times a second, near her: could a line be opened to her now? Is she in sight, not the other side of a wall?)
  sort(off) { const a = audioCtx(), up = this.on && !(this.g.hud && this.g.hud.muted) && !!a && a.state === 'running'; this.may = this.on && resting() <= 0; this.able = up && this.may && state() === 'yes'; if (!off) { if (this.g.hud && this.g.hud.muted) this.end('muted'); return; }
    this.clear = this.close && this.may && this.flat < 2.8 && this.look > 0.6 && (this.able || state() === 'ask') && this.sees(); if (this.able && this.clear) ready(a).catch(() => {}); }
  sees() { const c = this.nan(), p = this.g.player; return !!c && (!p.canReach || p.canReach(c.headPos(_h))); }
  // (the one time B's not hers: something else of yours opens with it then, dream/guns.js)
  get lent() { const D = this.g.dream; return !!D && (D.on || (D.phase === 'stolen' && !!D.guns && D.guns.have.length > 0)); }
  press() { let b = false; for (const h of this.g.player.hands || []) if (h.handedness === 'right' && h.source && !h.isHand && h.source.gamepad) { const q = h.source.gamepad.buttons[5]; b = !!(q && q.pressed); } if (b && !this.bWas && !(this.g.hero && this.g.hero.special(1, true)) && this.close && !this.lent && !(this.g.vr && this.g.vr.open)) this.toggle(); this.bWas = b; }

  toggle() {
    if (this.ok !== 'yes') { this.getMic(); return; }
    want(!this.on); this.fresh = true; this.byMe = true; this.lookT = 0; this.g.sfx('notify', null, 0.4);      // (want: and this.on with it, by 'xm-nanears')
    this.g.hud.toast(this.on ? '👂 Nan can hear you: just talk' : '🔇 Nan can’t hear you now', 2.5);
  }
  // (the browser hasn't been told yes yet: it asks now. It may be that in a headset the question can't be seen from in there: so if there's no answer in a while, it's said how else, and it's waiting when they come out)
  async getMic() {
    const xr = this.g.renderer.xr.isPresenting, how = () => { if (!this.dead && this.g.renderer.xr.isPresenting) this.g.hud.toast('🎤 To talk to Nan, come out of VR and say yes there', 6); }; let late = 0;
    if (this.asking) { if (xr) how(); return; } this.asking = true;
    try {
      const s = await allowed(); if (this.dead) return; if (s === 'yes') { if (!this.on) this.toggle(); return; }
      if (xr && s !== 'no') { this.told = 'xr'; askedNow(); this.g.hud.toast('🎤 Say yes to the microphone, and Nan can hear you', 6); late = setTimeout(how, 8000); }
      const q = s === 'no' ? 'no' : await ask(true); clearTimeout(late); this.lookT = 0; if (this.dead) return;
      if (q === 'yes') { const c = this.nan(); this.fresh = true; this.sort(true); if (c && xr === this.g.renderer.xr.isPresenting && this.st === 'off' && this.able && this.flat < FAR && c.rag.mode === 'anim' && !c.down && !document.body.classList.contains('paused')) this.begin(c); }
      else if (s === 'no') this.g.hud.toast('🎤 The microphone’s blocked. You can allow it in your browser’s settings', 4); else if (q === 'none') { this.none = true; this.g.hud.toast('🎤 No microphone found on this one', 3); }
      else if (q === 'ask') how();      // (waved away, or it was never shown)
    } finally { clearTimeout(late); this.asking = false; }
  }
  // (in the headset, stood by her and looking at her, and the browser's not been told: asked the once, on this device. After that it's B, or the line on the title page)
  askXR() { if (this.told) return; this.told = 'xr'; if (!askedYet()) this.getMic(); }

  // ---------------- being knocked about ----------------
  // her written lines go through here while you're near her: one about being hit is said in her own voice instead, and she doesn't chatter in the made-up one while there's a real one to be had
  voice(c) {
    if (this.said === c) return; this.said = c; const say = c.say; c.say = (b, pri) => {
      const near = !this.dead && this.g.modeId === 'roam', on = near && this.st !== 'off';
      if (on) { if (KNOCK[b]) this.react(b); else if (!IDLE.test(b)) this.kept = { b, pri, t: now() }; return false; }      // (on the line: one voice at a time)
      if (near && this.able && this.wait <= 2 && this.flat < (KNOCK[b] ? 9 : 5)) { if (KNOCK[b]) { this.hurt = now(); return false; } if (IDLE.test(b)) return false; }
      const r = say.call(c, b, pri); if (r) this.own = now(); return r; };
  }
  // (what she'd have said while she was on the line, if it's not gone stale)
  after(c) { const o = this.kept; if (now() - o.t > 12) { this.kept = null; return; } if (this.wait > 0.5) return; this.kept = null; c.say(o.b, o.pri); }
  react(kind) {
    const t = now(), ws = this.ws; if (this.st !== 'on' || !ws || ws.readyState !== 1 || t - (this.reactT || 0) < 3.5) return; this.reactT = t; this.shush(); this.cut = this.ev;
    this.note(kind); ws.send(JSON.stringify({ type: 'user_message', text: '[GAME] ' + KNOCK[kind] }));
  }
  // (on the floor, in the air or in your arms: still on the line, but her ear's out and the mic hears nothing)
  floored(c, dt) {
    if (!this.floor) { this.floor = true; this.floorT = 0; if (this.mic) this.mic.hush(true); if (now() - (this.reactT || 0) > 0.5) { this.shush(); this.cut = this.ev; } }
    if ((this.floorT += dt) > 25) { this.end('down'); return; } if (this.left() > 0) c.speakT = Math.max(c.speakT, this.left() + 0.1); this.follow(c);
  }

  // ---------------- she stops and turns to you ----------------
  begin(c, hi = null) {
    this.fresh = false; this.hi = hi; this.grace = hi ? 6 : 0; this.floor = false; this.ev = 0; this.cut = undefined; this.reactT = hi ? now() : 0; if (this.ok !== 'yes') return;
    const ctx = audioCtx(); if (!ctx || ctx.state !== 'running' || !chatBus()) return;
    this.c = c; this.sat = !!c.seated; this.t = 0; this.awayT = 0; this.was = c.active; this.take(c);
    // (nobody chips in while you're talking: not her own written lines, nor whoever's stood next to you)
    this.gate0 = Character.sayGate; this.gate = (o) => o.id !== 'joan' && Math.hypot(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z) > 6 && (!this.gate0 || this.gate0(o)); Character.sayGate = this.gate;
    // (the headset's off, or everything's stopped: no pictures are being drawn, so nothing else would shut the mic)
    clearInterval(this.watch); this.watch = setInterval(() => { if (now() - this.seen > 1) this.end('paused'); }, 300);
    this.st = 'opening'; this.duck = 0; this.playAt = 0; this.srcs = new Set(); this.quiet = 0; this.connect(ctx);
  }
  take(c) {
    const L = this.g.life, H = L && L.habits; if (c.talkIn && L && L.talks) try { L.talks.stop(c.talkIn); } catch (e) {} if (H && c.habit) H.stop(c);
    if (!this.sat) { if (L) L.release(c); c.mvNext = c.mvO = null; c.trip = null; c.waveTo = null; if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; c.walkGoal = null; } c.life = { k: 'nantalk', until: 1e9 }; }
    c.active = false; c.habitT = 1e4;
  }
  follow(c) { if (!this.pan) return; c.headPos(_h); const t = this.ctx.currentTime, q = this.pan; if (q.positionX) { q.positionX.setTargetAtTime(_h.x, t, 0.05); q.positionY.setTargetAtTime(_h.y, t, 0.05); q.positionZ.setTargetAtTime(_h.z, t, 0.05); } else q.setPosition(_h.x, _h.y, _h.z); }
  hold(c, p, dt) {
    if (!this.sat) c.faceYaw = Math.atan2(p.head.x - c.rag.root.x, p.head.z - c.rag.root.z); else if (c.life && c.life.k === 'sit' && this.g.life) c.life.until = Math.max(c.life.until, this.g.life.t + 6);      // (she doesn't get up in the middle of it)
    c.lookAt = p.head; c.lookUntil = c.t + 0.5; c.quietT = 0; c.nextMove = 5;
    const left = this.left(); if (left > 0) { c.speakT = Math.max(c.speakT, left + 0.1); this.spoke = true; } else if (this.spoke) { this.spoke = false; c.speakT = Math.min(c.speakT, 0.25); }      // (her mouth stops when she does)
    this.follow(c);
    if ((this.duck -= dt) <= 0) { this.duck = 1.5; turnDown(2, 0.4); }
  }
  left() { return this.ctx && this.playAt ? Math.max(0, this.playAt - this.ctx.currentTime) + this.qs : this.qs; }

  // ---------------- the line ----------------
  async connect(ctx) {
    this.ctx = ctx; const n = this.n = (this.n || 0) + 1, live = () => this.n === n && this.st !== 'off';
    const bus = chatBus(), pan = this.pan = ctx.createPanner(); pan.panningModel = 'equalpower'; pan.distanceModel = 'linear'; pan.refDistance = 2; pan.maxDistance = HEAR_RANGE; pan.rolloffFactor = 1; this.gain = ctx.createGain(); this.gain.gain.value = LOUD; this.gain.connect(pan); pan.connect(bus.out);
    const mic = this.mic = new Mic(ctx, (pcm, loud) => this.heard(pcm, loud)); mic.lost = () => { if (live()) this.fail('mic'); };
    const up = mic.start().catch(async e => { if (!live()) return; if (e && /NotAllowed|Security/.test(e.name) && await allowed() !== 'yes') want('no'); else if (live()) this.fail('mic'); });
    // (the line's not opened till the microphone is, if the browser might be asking about it again: there are only so many talks a day. It's sure? Then both at once, and she's quicker)
    if (!certain()) { this.late = setTimeout(() => { if (live() && !mic.open) this.end('no answer'); }, 20000); await up; if (!live()) return; clearTimeout(this.late); if (!mic.open) { this.end('no mic'); return; } }
    const late = this.late = setTimeout(() => { if (live() && this.st === 'opening') this.fail('slow'); }, 7000);
    let ws; try { ws = this.ws = new WebSocket(line(), 'convai'); } catch (e) { this.fail('line'); return; }
    ws.onopen = () => { if (!live()) return; const [who, note] = WHO[this.g.me] || ['darling', '']; const hi = (this.hi || pick(other() ? (this.met ? CALM.again : CALM.hello) : this.met ? AGAIN : HELLO)).replace('NAME', who); this.met = true;
      ws.send(JSON.stringify({ type: 'conversation_initiation_client_data', dynamic_variables: { opening: hi, who, who_note: note, house: this.g.room && this.g.room.park ? 'your park home at Sandy Bay' : 'your old family house, where Karen and Lisa grew up' } })); };
    ws.onmessage = (e) => { if (!live()) return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } this.got(m); if (m.type === 'conversation_initiation_metadata') { clearTimeout(late); bad = 0; up.then(() => { if (live() && this.st === 'opening' && mic.open) { this.st = 'on'; this.g.sfx('notify', null, 0.35); } }); } };
    ws.onclose = (e) => { clearTimeout(late); if (!live()) return; this.note('closed ' + e.code + ' ' + e.reason); if (this.st === 'opening' || (e.code !== 1000 && e.code !== 1005)) this.fail(/quota|credit|limit|exceed|payment/i.test(e.reason) && !/concurren/i.test(e.reason) ? 'limit' : 'line'); else this.drain(); };
  }
  // (she's said goodbye, or nobody's said anything for a while: whatever she's in the middle of saying is heard out first)
  drain(why = 'done', then = null) { const n = this.n; if (this.mic) this.mic.stop(); this.mic = null; this.st = 'bye'; setTimeout(() => { if (this.n === n && this.st === 'bye') { this.end(why); if (then) then(); } }, this.left() * 1000 + 300); }
  heard(pcm, loud) {
    const ws = this.ws; if (this.st !== 'on' || !ws || ws.readyState !== 1) return;
    const hush = this.floor || this.left() > 0 || (this.quiet = Math.max(0, this.quiet - 0.1)) > 0; if (this.left() > 0) this.quiet = TAIL;
    this.loud = hush ? 0 : loud; ws.send('{"user_audio_chunk":"' + (hush ? SILENCE : b64(pcm)) + '"}');
  }
  got(m) {
    const c = this.c;
    switch (m.type) {
      case 'conversation_initiation_metadata': { const i = m.conversation_initiation_metadata_event || {}; this.rate = +(/pcm_(\d+)/.exec(i.agent_output_audio_format || '') || [0, 16000])[1]; break; }
      case 'ping': this.ws.send(JSON.stringify({ type: 'pong', event_id: m.ping_event.event_id })); break;
      case 'audio': { const a = m.audio_event; if (a && a.audio_base_64 && !(a.event_id <= this.cut)) { this.ev = Math.max(this.ev || 0, a.event_id || 0); this.play(a.audio_base_64); } break; }
      case 'agent_response': { const s = String((m.agent_response_event || {}).agent_response || '').replace(/\[[^\]]*\]|\*[^*]*\*/g, '').replace(/\s+/g, ' ').trim(); if (s && c) c.showLine(s, 9, this.left()); break; }
      case 'interruption': this.cut = (m.interruption_event || {}).event_id; this.shush(); break;
    }
  }
  // (what's happened, for the tests: never a word that's been said)
  note(t) { this.log.push(t); if (this.log.length > 30) this.log.shift(); }
  // her voice as it comes: unpacked three quarters of a second of it to a picture, however much comes at once
  play(b) { this.q.push(b); this.qs += b.length * 0.375 / (this.rate || 16000); if (this.q.length === 1) this.pump(); }
  pump() {
    const b = this.q[0], ctx = this.ctx, i0 = this.qi, s = atob(i0 || b.length > BIT ? b.slice(i0, i0 + BIT) : b), n = s.length >> 1, rate = this.rate || 16000; this.qs = Math.max(0, this.qs - Math.min(BIT, b.length - i0) * 0.375 / rate); if ((this.qi += BIT) >= b.length) { this.q.shift(); this.qi = 0; if (!this.q.length) this.qs = 0; }
    if (!n) return; const a = ctx.createBuffer(1, n, rate), d = a.getChannelData(0);
    for (let i = 0; i < n; i++) { let v = s.charCodeAt(i * 2) | (s.charCodeAt(i * 2 + 1) << 8); if (v > 32767) v -= 65536; d[i] = v / 32768; }
    const q = ctx.createBufferSource(); q.buffer = a; q.connect(this.gain); const at = Math.max(ctx.currentTime + 0.06, this.playAt); q.start(at); this.playAt = at + a.duration; this.srcs.add(q); q.onended = () => { try { q.disconnect(); } catch (e) {} this.srcs && this.srcs.delete(q); };
  }
  shush() { for (const q of this.srcs || []) try { q.onended = null; q.stop(); q.disconnect(); } catch (e) {} if (this.srcs) this.srcs.clear(); this.playAt = 0; this.q.length = 0; this.qi = this.qs = 0; }

  // no line to be had: one of her ordinary lines instead, as if there'd never been one, and left alone for a while (an hour if the day's talks are used up; or two minutes, then four, up to twenty)
  fail(why) {
    this.note('failed: ' + why); rest(why === 'limit' ? 3600 : why === 'mic' ? 300 : Math.min(1200, 120 * 2 ** bad++)); this.able = this.clear = false; const c = this.c, k = this.hi ? 'hit' : this.st === 'opening' && !this.greeted ? 'greet' : 'chatter', say = () => { if (this.dead || !c || c.disposed || this.st !== 'off') return; this.greeted = true; this.kept = null; c.say(k, 4); };
    if (this.left() > 0.2) this.drain(why, say); else { this.end(why); say(); } }
  // the mic shut, the line shut, and Nan given back just as she was
  end(why = '') {
    if (this.st === 'off') return; this.note('end: ' + why); this.st = 'off'; this.n++; this.loud = 0; this.floor = false; this.fresh = !/^(done|long)$/.test(why); this.atX = this.g.player.head.x; this.atZ = this.g.player.head.z; this.wait = Math.max(this.wait, 1.5); clearInterval(this.watch); clearTimeout(this.late); this.watch = this.late = 0;
    if (this.mic) { this.mic.stop(); this.mic = null; } const ws = this.ws; this.ws = null; if (ws) { ws.onopen = ws.onmessage = ws.onclose = null; try { ws.close(1000); } catch (e) {} }
    this.shush(); try { this.gain && this.gain.disconnect(); this.pan && this.pan.disconnect(); } catch (e) {} this.gain = this.pan = this.srcs = this.ctx = null; try { turnDown(0); } catch (e) {}
    if (Character.sayGate === this.gate) Character.sayGate = this.gate0 || null; this.gate = this.gate0 = null;
    const c = this.c; this.c = null; if (c && !c.disposed) { c.speakT = Math.min(c.speakT, 0.25); c.lookUntil = 0; c.lookAt = null; c.habitT = 5 + Math.random() * 7; c.quietT = 0;
      if (!this.sat && c.life && c.life.k === 'fight') this.owed = true;      // (something else has her now, a food fight: she's hers again when that's done)
      else { c.active = this.was !== false; if (!this.sat) { c.life = { k: 'none', until: 0 }; c.faceYaw = null; c.nextMove = 2 + Math.random() * 3; } } }
    this.spoke = false; this.cut = undefined; if (this.ear) this.ear.visible = false; this.chip(c);      // (the light's out the moment the mic is, even if nothing's being drawn)
  }

  // ---------------- the ear by her head (you're being heard), and the label on a screen ----------------
  makeEar() {
    const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d'); x.fillStyle = '#1f9d55'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.lineWidth = 7; x.strokeStyle = '#fff'; x.stroke(); x.font = '68px "Apple Color Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('👂', 64, 70);
    const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; const E = this.ear = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })); E.renderOrder = 999; E.userData.live = true; E.visible = false;      // (the very kind of thing a speech bubble or a name is, so its shader's been there all along)
    this.g.scene.add(E);
  }
  show(c, xr) {
    const on = !!this.mic && this.mic.open && !this.floor; if (!on) { this.ear.visible = false; return; }
    const p = this.g.player; c.headPos(_h); _d.set(-p.fwd.z, 0, p.fwd.x).normalize(); const E = this.ear, s = this.st === 'opening' ? 0.1 : 0.13 + Math.min(0.05, this.loud * 0.6);      // (it grows as you talk: you can see she's hearing you)
    E.visible = true; E.material.opacity = this.st === 'opening' ? 0.45 : this.left() > 0 ? 0.55 : 1; E.scale.setScalar(E.scale.x > 0.5 ? s : E.scale.x + (s - E.scale.x) * 0.3); E.position.set(_h.x + _d.x * 0.25, _h.y + 0.08, _h.z + _d.z * 0.25);
  }
  makeChip() {
    const b = this.btn = document.createElement('button'); b.id = 'nan-chip'; b.type = 'button'; b.tabIndex = -1; b.hidden = true; b.innerHTML = '<style>' + LOOKS + '</style><span></span><kbd>T</kbd>'; this.lab = b.querySelector('span');
    for (const n of ['pointerdown', 'touchstart', 'mousedown']) b.addEventListener(n, (e) => { e.stopPropagation(); if (n === 'mousedown') e.preventDefault(); }, { passive: n !== 'mousedown' }); b.addEventListener('click', (e) => { e.stopPropagation(); b.blur(); this.toggle(); }); document.body.appendChild(b);
  }
  chip(c) {
    const p = this.g.player; let s = '', k = '';
    if (this.close && p.flatMode && !this.g.renderer.xr.isPresenting && !this.floor) {
      if (this.st === 'opening') { s = '👂 One moment…'; k = 'on'; } else if (this.st !== 'off') { if (this.left() > 0) { s = '💬 Nan’s talking'; k = 'on'; } else if (this.st === 'on') { s = '👂 Nan’s listening: just talk'; k = 'on'; } }
      else if (this.asking && pending()) s = '🎤 Tap Allow to talk to Nan';
      else if (!this.on) { if (this.byMe && !refused() && this.flat < 2.8 && this.look > 0.6) s = '🔇 Nan can’t hear you'; }      // (turned off just now. Turned off before, or no said to the microphone? Not a word: it's in Settings)
      else if (this.clear && this.fit && !this.none && this.ok === 'ask') { s = '💬 Talk to Nan'; k = 'ask'; }
    }
    if (this.dead || (!s && !this.chipS)) return; const b = this.btn || (this.makeChip(), this.btn);
    if (s !== this.chipS) { this.chipS = s; b.hidden = !s; if (s) { this.lab.textContent = s; b.className = k; } this.px = this.py = -999; } if (!s || !c) return;
    // by her: over her middle, and kept off the edges, the words along the top and the buttons along the bottom
    c.headPos(_h); _h.y -= 0.5; const cam = this.g.camera; _d.copy(_h).applyMatrix4(cam.matrixWorldInverse); const back = _d.z > -0.05; _h.project(cam); const W = this.W, H = this.H, m = Math.min(130, W * 0.36), x = Math.max(m, Math.min(W - m, back ? W / 2 : (_h.x * 0.5 + 0.5) * W)), y = Math.max(150, Math.min(H - (H > W ? 330 : 150), back ? H : (0.5 - _h.y * 0.5) * H));
    if (Math.abs(x - this.px) + Math.abs(y - this.py) > 0.7) { this.px = x; this.py = y; b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; }
  }
  dispose() {
    this.end('house cleared'); this.dead = true; this.on = this.able = false; clearInterval(this.watch); document.removeEventListener('visibilitychange', this.hid); removeEventListener('pagehide', this.hid2); removeEventListener('keydown', this.key); removeEventListener('xm-nanears', this.ears); removeEventListener('resize', this.size); this.g.renderer.xr.removeEventListener('sessionend', this.out);
    if (this.btn) { this.btn.remove(); this.btn = this.lab = null; } if (this.said) { delete this.said.say; this.said = null; } if (this.ear) { this.g.scene.remove(this.ear); this.ear.material.map.dispose(); this.ear.material.dispose(); this.ear = null; }
  }
}
