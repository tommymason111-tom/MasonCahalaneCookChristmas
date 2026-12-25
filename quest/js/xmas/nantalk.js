// TALK TO NAN: walk up to her in Free Roam, look at her, and talk. She answers out loud, making it up as she goes along.
// ONLY ON THE QUEST TEST PAGE (/quest/): main.js never loads this anywhere else, so the real game has no microphone and calls nobody.
//
// HOW: near her and looking at her for a moment, she stops what she's doing, turns to you, the ear comes up beside her head, and a line's opened to an
// ElevenLabs agent (its brief, voice and limits are in Tommy's ElevenLabs account: "Nan (Christmas Day game, test page)"). What you say goes up as you say
// it; what she says comes back as sound, played from where she's stood, with her bubble, her mouth and her hands going as they do for any line.
// It's a line of its own, not one of the written ones: voices.js still never makes a voice on the fly.
//   the ear      green: the mic's live. Gone: it's shut, and nothing's being sent
// NOTHING TO PRESS (the owner): you just talk. B on the right controller (B on a keyboard, or the label on a phone) only turns her ears off and on, for a noisy room
// KNOCK HER OVER (or pick her up, or throw her) and she's still on the line: she's told what's happened ([GAME] ...) and says something about it, in her own voice, and she's listening
// again the moment she's up. Hit her when you weren't talking and she gets up, says something, and then she's listening. Her written lines for being hit have no voice: they're not used here.
// It ends when you walk off, look away for a few seconds, say nothing for a while, pause, take the headset off, or after five minutes. The cost is by the
// minute the line's open, so it's never left open. While she's talking the mic's sent as silence, or she'd hear herself out of the headset and answer that.
// No key in here: the agent only answers this game's own web address, so many chats a day, and there's nothing else in the account it can reach.
import * as THREE from 'three';
import { audioCtx, chatBus, turnDown, HEAR_RANGE } from '../audio.js';
import { Character } from '../character.js';
import { Mic, line, other, state, allowed, ask, wanted, want } from './nanmic.js';

const NEAR = 1.9, FAR = 3.2, LOOK = 0.9, AWAY = 0.45, DWELL = 0.8, MOST = 300, TAIL = 0.35;      // (metres, how squarely you're looking at her, seconds)
const SILENCE = 'A'.repeat(4267) + '=';      // (a tenth of a second of nothing: 3200 noughts)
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

export class NanTalk {
  constructor(g) {
    this.g = g; this.st = 'off'; this.dwell = 0; this.awayT = 0; this.wait = 0; this.seen = now(); this.met = false; this.loud = 0; this.bWas = true; this.on = wanted(); this.told = false; this.log = [];
    this.g.talk = this; allowed();
    // (paused, or the headset's off: no pictures are being drawn, so nothing else would shut the mic)
    this.watch = setInterval(() => { if (this.st !== 'off' && now() - this.seen > 2) this.end('paused'); }, 400);
    this.hid = () => { if (document.hidden && this.st !== 'off') this.end('hidden'); }; document.addEventListener('visibilitychange', this.hid); addEventListener('pagehide', this.hid2 = () => this.end('gone'));
    this.key = (e) => { if (e.code === 'KeyB' && !e.repeat && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '') && this.close) this.toggle(); }; addEventListener('keydown', this.key);
  }
  get ok() { return state(); }      // (asked each time: a house is often built before the browser's been told yes)
  nan() { const c = this.g.who('joan'); return c && c.rag && c.rag.mesh && c.rag.group.visible ? c : null; }

  update(dt) {
    this.seen = now(); if (this.wait > 0) this.wait -= dt;
    const c = this.nan(), p = this.g.player; if (this.owed && c && !this.c && c.life && c.life.k === 'none' && !c.active) { c.active = true; this.owed = false; }
    if (!c || this.g.modeId !== 'roam') { if (this.st !== 'off') this.end('no nan'); this.close = false; this.chip(); return; }
    c.headPos(_h); _d.copy(_h).sub(p.head); const flat = Math.hypot(_d.x, _d.z), far = _d.length(), look = far > 1e-3 ? _d.dot(p.fwd) / far : 0;
    this.close = flat < 4 && Math.abs(_d.y) < 1.7;
    const xr = this.g.renderer.xr.isPresenting; if (xr) this.press();
    this.flat = flat; this.voice(c);
    const fit = c.rag.mode === 'anim' && !c.down, hurt = this.hurt && now() - this.hurt < 14;
    if (this.st === 'off') {
      const free = this.on && fit && !(c.life && c.life.k === 'fight') && !this.held(p);
      // (she's just been knocked about, and she's up: she has something to say about it, wherever you're looking)
      if (free && hurt && flat < 9 && this.wait <= 1.5) { this.hurt = 0; this.dwell = 0; this.begin(c, pick(other() ? CALM.hurt : HURT)); }
      else if (!(free && flat < NEAR && look > LOOK)) { this.dwell = 0; if (look < 0.8 || flat > NEAR + 0.2) this.fresh = true; }
      else if (!this.fresh && Math.hypot(p.head.x - this.atX, p.head.z - this.atZ) > 0.35) this.fresh = true;
      else if (this.fresh !== false && this.wait <= 0 && (this.dwell += dt) > DWELL) { this.dwell = 0; this.begin(c); }
    } else if (!fit) this.floored(c, dt);
    else {
      if (this.floor) { this.floor = false; this.sat = false; this.take(c); this.grace = 7; if (flat < 9) this.react('hit'); }
      this.t += dt; if (this.grace > 0) this.grace -= dt; const mine = this.sat || (c.life && c.life.k === 'nantalk');
      this.awayT = look < AWAY ? this.awayT + dt : 0;
      if (!mine) this.end('busy'); else if (!(this.grace > 0) && (flat > FAR || this.awayT > 4)) this.end('left'); else if (this.t > MOST) this.end('long'); else this.hold(c, p, dt);
    }
    this.show(c, xr); this.chip();
  }
  held(p) { for (const h of p.hands || []) if (h.heldPart) return true; return !!(p.flatHolder && p.flatHolder.heldPart); }
  press() { let b = false; for (const h of this.g.player.hands || []) if (h.handedness === 'right' && h.source && !h.isHand && h.source.gamepad) { const q = h.source.gamepad.buttons[5]; b = !!(q && q.pressed); } if (b && !this.bWas && this.close) this.toggle(); this.bWas = b; }

  toggle() {
    if (this.ok !== 'yes') { this.getMic(); return; }
    this.on = !this.on; want(this.on); this.fresh = true; this.g.sfx('notify', null, 0.4); if (!this.on && this.st !== 'off') this.end('switched off');
    this.g.hud.toast(this.on ? '👂 Nan can hear you: just talk' : '🔇 Nan can’t hear you now', 2.5);
  }
  // (the browser hasn't been told yes yet: on a screen it asks now. In a headset it can't be seen, so it has to be done on the title page)
  async getMic() {
    if (await allowed() === 'yes') { this.on = true; this.fresh = true; return; }
    if (this.g.renderer.xr.isPresenting) { if (!this.told) { this.told = true; this.g.hud.toast('🎤 Nan can’t hear you yet: come out of VR and tap Allow for the microphone', 6); } return; }
    if (this.told) return; this.told = true; const q = await ask(); this.told = q === 'no'; if (q === 'yes') { this.on = true; this.fresh = true; } else if (q !== 'ask') this.g.hud.toast(q === 'none' ? '🎤 No microphone found' : '🎤 The microphone’s blocked for this site', 4);
  }

  // ---------------- being knocked about ----------------
  // her written lines go through here while you're near her: one about being hit is said in her own voice instead, and she doesn't chatter in the made-up one while there's a real one to be had
  voice(c) {
    if (this.said === c) return; this.said = c; const say = c.say; c.say = (b, pri) => {
      if (this.dead || !this.on || state() !== 'yes' || this.wait > 2 || this.g.modeId !== 'roam' || !(this.flat < (KNOCK[b] ? 9 : 5))) return say.call(c, b, pri);
      if (KNOCK[b]) { if (this.st === 'off') this.hurt = now(); else this.react(b); return false; }
      return IDLE.test(b) ? false : say.call(c, b, pri); };
  }
  react(kind) {
    const t = now(), ws = this.ws; if (this.st !== 'on' || !ws || ws.readyState !== 1 || t - (this.reactT || 0) < 3.5) return; this.reactT = t; this.shush(); this.cut = this.ev;
    this.log.push('[' + kind + ']'); ws.send(JSON.stringify({ type: 'user_message', text: '[GAME] ' + KNOCK[kind] }));
  }
  // (on the floor, in the air or in your arms: still on the line, but the mic's sent as silence)
  floored(c, dt) {
    if (!this.floor) { this.floor = true; this.floorT = 0; if (now() - (this.reactT || 0) > 0.5) { this.shush(); this.cut = this.ev; } }
    if ((this.floorT += dt) > 25) { this.end('down'); return; } if (this.left() > 0) c.speakT = Math.max(c.speakT, this.left() + 0.1); this.follow(c);
  }

  // ---------------- she stops and turns to you ----------------
  begin(c, hi = null) {
    this.fresh = false; this.hi = hi; this.grace = hi ? 6 : 0; this.floor = false; this.ev = 0; this.cut = undefined; this.reactT = hi ? now() : 0;
    if (this.ok !== 'yes') { this.getMic(); return; }
    const ctx = audioCtx(); if (!ctx || ctx.state !== 'running' || !chatBus()) return;
    this.c = c; this.sat = !!c.seated; this.t = 0; this.awayT = 0; this.was = c.active; this.take(c);
    // (nobody chips in while you're talking: not her own written lines, nor whoever's stood next to you)
    this.gate0 = Character.sayGate; this.gate = (o) => o.id !== 'joan' && Math.hypot(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z) > 6 && (!this.gate0 || this.gate0(o)); Character.sayGate = this.gate;
    this.st = 'opening'; this.duck = 0; this.playAt = 0; this.srcs = new Set(); this.quiet = 0; this.connect(ctx);
  }
  take(c) {
    const L = this.g.life, H = L && L.habits; if (c.talkIn && L && L.talks) try { L.talks.stop(c.talkIn); } catch (e) {} if (H && c.habit) H.stop(c);
    if (!this.sat) { if (L) L.release(c); c.mvNext = c.mvO = null; c.trip = null; c.waveTo = null; if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; c.walkGoal = null; } c.life = { k: 'nantalk', until: 1e9 }; }
    c.active = false; c.habitT = 1e4;
  }
  follow(c) { if (!this.pan) return; c.headPos(_h); const t = this.ctx.currentTime, q = this.pan; if (q.positionX) for (const k of ['X', 'Y', 'Z']) q['position' + k].setTargetAtTime(_h[k.toLowerCase()], t, 0.05); else q.setPosition(_h.x, _h.y, _h.z); }
  hold(c, p, dt) {
    if (!this.sat) c.faceYaw = Math.atan2(p.head.x - c.rag.root.x, p.head.z - c.rag.root.z); c.lookAt = p.head; c.lookUntil = c.t + 0.5; c.quietT = 0; c.nextMove = 5;
    const left = this.left(); if (left > 0) { c.speakT = Math.max(c.speakT, left + 0.1); this.spoke = true; } else if (this.spoke) { this.spoke = false; c.speakT = Math.min(c.speakT, 0.25); }      // (her mouth stops when she does)
    this.follow(c);
    if ((this.duck -= dt) <= 0) { this.duck = 1.5; turnDown(2, 0.4); }
  }
  left() { return this.ctx && this.playAt ? Math.max(0, this.playAt - this.ctx.currentTime) : 0; }

  // ---------------- the line ----------------
  async connect(ctx) {
    this.ctx = ctx; const n = this.n = (this.n || 0) + 1, live = () => this.n === n && this.st !== 'off';
    const bus = chatBus(), pan = this.pan = ctx.createPanner(); pan.panningModel = 'equalpower'; pan.distanceModel = 'linear'; pan.refDistance = 2; pan.maxDistance = HEAR_RANGE; pan.rolloffFactor = 1; this.gain = ctx.createGain(); this.gain.gain.value = 1.6; this.gain.connect(pan); pan.connect(bus.out);
    const late = setTimeout(() => { if (live() && this.st === 'opening') this.fail('slow'); }, 9000);
    const mic = this.mic = new Mic(ctx, (pcm, loud) => this.heard(pcm, loud)); mic.lost = () => { if (live()) this.fail('mic'); };
    const up = mic.start().catch(e => { if (live()) { this.fail('mic'); } });
    let ws; try { ws = this.ws = new WebSocket(line(), 'convai'); } catch (e) { clearTimeout(late); this.fail('line'); return; }
    ws.onopen = () => { if (!live()) return; const [who, note] = WHO[this.g.me] || ['darling', '']; const hi = (this.hi || pick(other() ? (this.met ? CALM.again : CALM.hello) : this.met ? AGAIN : HELLO)).replace('NAME', who); this.met = true;
      ws.send(JSON.stringify({ type: 'conversation_initiation_client_data', dynamic_variables: { opening: hi, who, who_note: note, house: this.g.room && this.g.room.park ? 'your park home at Sandy Bay' : 'your old family house, where Karen and Lisa grew up' } })); };
    ws.onmessage = (e) => { if (!live()) return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } this.got(m); if (m.type === 'conversation_initiation_metadata') { clearTimeout(late); up.then(() => { if (live() && this.st === 'opening') { this.st = 'on'; this.g.sfx('notify', null, 0.35); } }); } };
    ws.onclose = (e) => { clearTimeout(late); if (!live()) return; this.log.push('closed ' + e.code + ' ' + e.reason); if (this.st === 'opening' || (e.code !== 1000 && e.code !== 1005)) this.fail(/quota|credit|limit|exceed|payment/i.test(e.reason) ? 'limit' : 'line'); else this.drain(); };
  }
  // (she's said goodbye, or nobody's said anything for a while: whatever she's in the middle of saying is heard out first)
  drain() { const n = this.n; if (this.mic) this.mic.stop(); this.st = 'bye'; setTimeout(() => { if (this.n === n && this.st === 'bye') this.end('done'); }, this.left() * 1000 + 300); }
  heard(pcm, loud) {
    const ws = this.ws; if (this.st !== 'on' || !ws || ws.readyState !== 1) return;
    const hush = this.floor || this.left() > 0 || (this.quiet = Math.max(0, this.quiet - 0.1)) > 0; if (this.left() > 0) this.quiet = TAIL;
    this.loud = hush ? 0 : loud; ws.send('{"user_audio_chunk":"' + (hush ? SILENCE : b64(pcm)) + '"}');
  }
  got(m) {
    const c = this.c;
    switch (m.type) {
      case 'conversation_initiation_metadata': { const i = m.conversation_initiation_metadata_event || {}; this.id = i.conversation_id; this.rate = +(/pcm_(\d+)/.exec(i.agent_output_audio_format || '') || [0, 16000])[1]; break; }
      case 'ping': this.ws.send(JSON.stringify({ type: 'pong', event_id: m.ping_event.event_id })); break;
      case 'audio': { const a = m.audio_event; if (a && a.audio_base_64 && !(a.event_id <= this.cut)) { this.ev = Math.max(this.ev || 0, a.event_id || 0); this.play(a.audio_base_64); } break; }
      case 'agent_response': { const s = String((m.agent_response_event || {}).agent_response || '').replace(/\[[^\]]*\]|\*[^*]*\*/g, '').replace(/\s+/g, ' ').trim(); if (s && c) { this.log.push('Nan: ' + s); if (this.log.length > 40) this.log.shift(); c.showLine(s, 9, this.left()); } break; }
      case 'user_transcript': this.log.push('you: ' + ((m.user_transcription_event || {}).user_transcript || '')); break;
      case 'interruption': this.cut = (m.interruption_event || {}).event_id; this.shush(); break;
    }
  }
  play(b) {
    const ctx = this.ctx, s = atob(b), n = s.length >> 1; if (!n) return; const a = ctx.createBuffer(1, n, this.rate || 16000), d = a.getChannelData(0);
    for (let i = 0; i < n; i++) { let v = s.charCodeAt(i * 2) | (s.charCodeAt(i * 2 + 1) << 8); if (v > 32767) v -= 65536; d[i] = v / 32768; }
    const q = ctx.createBufferSource(); q.buffer = a; q.connect(this.gain); const at = Math.max(ctx.currentTime + 0.06, this.playAt); q.start(at); this.playAt = at + a.duration; this.srcs.add(q); q.onended = () => { try { q.disconnect(); } catch (e) {} this.srcs.delete(q); };
  }
  shush() { for (const q of this.srcs || []) try { q.onended = null; q.stop(); q.disconnect(); } catch (e) {} if (this.srcs) this.srcs.clear(); this.playAt = 0; }

  fail(why) { this.log.push('failed: ' + why); this.wait = why === 'limit' ? 300 : 20;
    this.g.hud.toast(why === 'limit' ? '👂 Nan’s used up her talking minutes for now' : why === 'mic' ? '🎤 Nan can’t get at the microphone' : '📶 Nan can’t hear you: the line didn’t connect. Try again in a moment', 4); this.end(why); }
  // the mic shut, the line shut, and Nan given back just as she was
  end(why = '') {
    if (this.st === 'off') return; this.log.push('end: ' + why); this.st = 'off'; this.n++; this.loud = 0; this.floor = false; this.fresh = !/^(done|long)$/.test(why); this.atX = this.g.player.head.x; this.atZ = this.g.player.head.z; this.wait = Math.max(this.wait, 1.5);
    if (this.mic) { this.mic.stop(); this.mic = null; } const ws = this.ws; this.ws = null; if (ws) { ws.onopen = ws.onmessage = ws.onclose = null; try { ws.close(1000); } catch (e) {} }
    this.shush(); try { this.gain && this.gain.disconnect(); this.pan && this.pan.disconnect(); } catch (e) {} this.gain = this.pan = null; try { turnDown(0); } catch (e) {}
    if (Character.sayGate === this.gate) Character.sayGate = this.gate0 || null; this.gate = this.gate0 = null;
    const c = this.c; this.c = null; if (c && !c.disposed) { c.speakT = Math.min(c.speakT, 0.25); c.lookUntil = 0; c.lookAt = null; c.habitT = 5 + Math.random() * 7; c.quietT = 0;
      if (!this.sat && c.life && c.life.k === 'fight') this.owed = true;      // (something else has her now, a food fight: she's hers again when that's done)
      else { c.active = this.was !== false; if (!this.sat) { c.life = { k: 'none', until: 0 }; c.faceYaw = null; c.nextMove = 2 + Math.random() * 3; } } }
    this.spoke = false; this.cut = undefined; if (this.ear) this.ear.visible = false; this.chip();      // (the light's out the moment the mic is, even if nothing's being drawn)
  }

  // ---------------- the ear by her head (you're being heard), and the button on a screen ----------------
  show(c, xr) {
    const on = (this.st === 'on' || this.st === 'opening') && !this.floor; if (!on) { if (this.ear) this.ear.visible = false; return; }
    if (!this.ear) { const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d'); x.fillStyle = '#1f9d55'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.lineWidth = 7; x.strokeStyle = '#fff'; x.stroke(); x.font = '68px "Apple Color Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('👂', 64, 70);
      const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; this.ear = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })); this.ear.renderOrder = 999; this.ear.userData.live = true; this.g.scene.add(this.ear); }
    const p = this.g.player; c.headPos(_h); _d.set(-p.fwd.z, 0, p.fwd.x).normalize(); const E = this.ear, s = this.st === 'opening' ? 0.1 : 0.13 + Math.min(0.05, this.loud * 0.6);      // (it grows as you talk: you can see she's hearing you)
    E.visible = true; E.material.opacity = this.st === 'opening' ? 0.45 : this.left() > 0 ? 0.55 : 1; E.scale.setScalar(E.scale.x > 0.5 ? s : E.scale.x + (s - E.scale.x) * 0.3); E.position.set(_h.x + _d.x * 0.25, _h.y + 0.08, _h.z + _d.z * 0.25);
  }
  chip() {
    const up = this.close && this.g.player.flatMode && !this.g.renderer.xr.isPresenting, s = !up || this.ok !== 'yes' || this.floor ? '' : !this.on ? '🔇 Nan can’t hear you' : this.st === 'opening' ? '👂 One moment…' : this.st === 'on' ? (this.left() > 0 ? '💬 Nan’s talking' : '👂 Nan’s listening: just talk') : '';      // (what's going on, not something to press)
    if (s === this.chipS) return; this.chipS = s; let b = this.btn; if (!b) { if (!s) return; b = this.btn = document.createElement('button'); b.id = 'nan-chip'; b.type = 'button';
      b.style.cssText = 'position:fixed;right:max(12px,env(safe-area-inset-right));top:calc(max(10px,env(safe-area-inset-top)) + 58px);z-index:40;padding:10px 14px;min-height:44px;border-radius:999px;border:0;background:rgba(20,34,60,.88);color:#fff;font:800 14px/1.2 var(--fh,sans-serif);touch-action:manipulation';
      for (const n of ['pointerdown', 'touchstart']) b.addEventListener(n, (e) => e.stopPropagation(), { passive: true }); b.addEventListener('click', (e) => { e.stopPropagation(); this.toggle(); }); document.body.appendChild(b); }
    b.hidden = !s; b.textContent = s; b.style.background = this.st === 'on' ? 'rgba(24,120,68,.94)' : 'rgba(20,34,60,.88)';
  }
  dispose() { this.dead = true; this.end('house cleared'); clearInterval(this.watch); document.removeEventListener('visibilitychange', this.hid); removeEventListener('pagehide', this.hid2); removeEventListener('keydown', this.key); if (this.btn) this.btn.remove(); if (this.ear) { this.g.scene.remove(this.ear); this.ear.material.map.dispose(); this.ear.material.dispose(); this.ear = null; } }
}
