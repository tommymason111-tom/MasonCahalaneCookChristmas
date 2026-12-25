// TALK TO NAN, the microphone's side of it (the conversation itself: nantalk.js).
// THERE'S NO BUTTON TO TALK (the owner: you just walk up and talk). But the browser has to be told yes to the microphone once, and when it's asked depends on what you're playing on:
//   a phone or a computer   never as the page opens. Only when you first go to talk to Nan: a tap on "Talk to Nan" by her (or T or B), and the browser asks then
//   a headset               the same: by Nan, once, in there (nantalk.js). NEVER as the title page opens: a browser asks one thing at a time, so on a first visit the question about VR would be waiting behind this one,
//                           and PLAY IN VR would seem to do nothing. No answer from in there? You're told to come out and say yes, and there's a line on the title page to tap from then on (VR's been said yes to by that time)
// SAID NO? Then it's as if none of this was here, and it isn't asked again: Settings, TALK TO NAN, turns it on (or off) any time.
//   allowed()     has this browser said yes to the microphone? ('yes', 'ask' or 'no')      state(): the same, as last heard, straight away
//   ask(keep)     have the browser ask. (keep: they're off to talk to her this second, so the microphone's handed straight over (Mic) instead of being shut and opened again)
//   wanted()      is she to be listening at all?      want(on)      refused(): they said no
//   resting()     the line couldn't be had, or the day's talks are used up: how many more seconds till it's worth trying (kept on the device, as a phone loads the page again for each house)
//   Mic           the microphone while Nan can hear you: 16 kHz, one voice, a tenth of a second at a time. Shut (and its light out) the rest of the time. Never two at once
//   titleNote()   the headset's line of writing on the title page      flip()   the switch in Settings (menu.js)
//   check()       ?nancheck=1 on the title screen: does the line to Nan work? (no microphone needed: she says one line and that's it)
// Nothing's kept, and nothing leaves the device but what nantalk.js sends while she's listening.
export const AGENT = 'agent_0601map14mr7fj8s27zc12m92q5k', LINE = 'wss://api.elevenlabs.io/v1/convai/conversation?agent_id=';
// ANOTHER VOICE FOR HER, kept off the open page: it's only for a device that's been to this page with ?nan=<the word> on the end of the address (once; it's kept there. ?nan=off: the usual one again).
// What's here is locked with that word, which isn't written down anywhere in the game: ask Tommy.
const LOCKED = ["XqAU2zjybTmv1FiIK8MLNw==","tWSh7KHNg9iORyy+","3n929FEEWMtqbHTVlN5srFlcgSeoxdj6dpODz0YkzANac5dissB8kEZVGu8mgEAfR6E="], MINE = 'xm_nanvoice', un = (t) => Uint8Array.from(atob(t), c => c.charCodeAt(0));
export const line = () => { let v = null; try { v = localStorage.getItem(MINE); } catch (e) {} return (window.__nanLine || LINE) + (v || AGENT); };
export const other = () => { try { return !!localStorage.getItem(MINE); } catch (e) { return false; } };
export const voiceReady = (async () => {
  const m = /[?&]nan=([^&]+)/.exec(location.search); if (!m) return; const w = decodeURIComponent(m[1]).trim().toLowerCase(); if (w === 'off') { try { localStorage.removeItem(MINE); } catch (e) {} return 'off'; }
  try { const [salt, iv, d] = LOCKED.map(un), k = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(w), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    localStorage.setItem(MINE, new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, k, d))); return 'on'; } catch (e) { return 'wrong'; }
})();
const APPLE = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
// (said: what the browser's told us on this visit. sure: it'll still be yes next time. An iPhone won't say beforehand, and its yes only lasts a few minutes once the microphone's shut: after that
//  it'd be asking out of the blue as you walked past Nan, so it's 'ask' again, and the label's back)
let said = null, sure = false, watching = false, lastOpen = 0; const LASTS = 8 * 60e3;
const ON = 'xm_nanears', REST = 'xm_nanrest', get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
export const wanted = () => !/^(0|no)$/.test(get(ON) || ''), refused = () => get(ON) === 'no';
export const want = (on) => { put(ON, on === 'no' ? 'no' : on ? '1' : '0'); dispatchEvent(new Event('xm-nanears')); };
export const resting = () => Math.max(0, (+(get(REST) || 0) - Date.now()) / 1000), rest = (secs) => put(REST, secs ? String(Math.round(Date.now() + secs * 1000)) : '0');
const LIKE = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } };

export const state = () => { if (said === 'yes' && !sure && !open && performance.now() - lastOpen > LASTS) said = null; return said || 'ask'; };
export async function allowed() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return said = 'no';
  if (sure) return 'yes';
  try { const p = await navigator.permissions.query({ name: 'microphone' }), hear = () => { if (p.state === 'granted') { said = 'yes'; if (!APPLE || !lastOpen) sure = true; } else { const had = sure; sure = false; said = p.state === 'denied' ? 'no' : said === 'yes' && !had ? 'yes' : null; } }; hear(); if (!watching) { watching = true; p.onchange = hear; } } catch (e) {}
  return state();
}
// AN IPHONE plays everything as if it was a phone call while its microphone's open (quieter, and through Bluetooth headphones, thinner), and has been known to stay that way after. So it's told
// when the microphone's about to be opened, and when it's shut that the game's sound is just sound again; then it's left to make up its own mind, as it was. (Nothing else has this)
const session = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) {} };
let open = 0, after = 0;
async function getMic() { clearTimeout(after); if (!open) session('play-and-record'); open++; try { const s = await navigator.mediaDevices.getUserMedia(LIKE); said = 'yes'; lastOpen = performance.now(); return s; } catch (e) { closed(); throw e; } }
function closed() { open = Math.max(0, open - 1); if (open) return; lastOpen = performance.now(); session('playback'); clearTimeout(after); after = setTimeout(() => { if (!open) session('auto'); }, 700); }
const shut = (s) => { if (!s || s.nanShut) return; s.nanShut = true; for (const t of s.getTracks()) { t.onended = null; t.stop(); } closed(); };
// (told yes a moment ago, and she's about to be talked to: that very microphone's used. If she isn't after all, it's shut)
let kept = null, keptT = 0; const drop = () => { clearTimeout(keptT); const s = kept; kept = null; shut(s); };
let asking = null;
export function ask(keep = false) {
  return asking || (asking = (async () => { try { const s = await getMic(); allowed(); if (keep && !document.hidden) { drop(); kept = s; keptT = setTimeout(drop, 1500); } else shut(s); if (get(ON) !== '1') want(true); return 'yes'; }
    catch (e) { if (!e || !/NotAllowed|Security/.test(e.name)) return 'none'; said = null; let s = await allowed(); if (s === 'yes' || APPLE || !navigator.permissions) s = said = 'no'; if (s === 'no') want('no'); return s; } finally { asking = null; } })());      // ('ask': waved away, not refused)
}
export const pending = () => !!asking, certain = () => sure || !!kept;      // (certain: the browser won't be asking anything if it's opened now)

// off the main thread (and it's told when the talk's over, or it'd be running for good): whatever the device records at, brought down to 16 kHz (each number the average of the ones it stands for), 1600 at a time
const WORK = `registerProcessor('nan-ear', class extends AudioWorkletProcessor {
  constructor() { super(); this.k = sampleRate / 16000; this.b = new Int16Array(1600); this.n = 0; this.at = 0; this.sum = 0; this.c = 0; this.e = 0; this.port.onmessage = () => { this.gone = true; }; }
  process(ins) { if (this.gone) return false; const x = ins[0] && ins[0][0]; if (!x) return true;
    for (let i = 0; i < x.length; i++) { this.sum += x[i]; this.c++; this.at += 1; if (this.at >= this.k) { this.at -= this.k; const v = Math.max(-1, Math.min(1, this.sum / this.c)); this.sum = 0; this.c = 0; this.e += v * v; this.b[this.n++] = v * 32767;
      if (this.n === 1600) { const o = this.b; this.port.postMessage({ pcm: o.buffer, loud: Math.sqrt(this.e / 1600) }, [o.buffer]); this.b = new Int16Array(1600); this.n = 0; this.e = 0; } } }
    return true; } });`;
let made = null, making = null;      // (the worklet's once a sound context, and fetched as you come up to her: not at the moment the line opens)
export function ready(ctx) { if (made === ctx || !ctx.audioWorklet) return Promise.resolve(); if (making && making.ctx === ctx) return making; const u = URL.createObjectURL(new Blob([WORK], { type: 'text/javascript' })), p = making = ctx.audioWorklet.addModule(u).then(() => { made = ctx; }).finally(() => { URL.revokeObjectURL(u); if (making === p) making = null; }); p.ctx = ctx; return p; }

export class Mic {
  constructor(ctx, heard) { this.ctx = ctx; this.heard = heard; this.open = false; this.gone = false; }
  async start() {
    const k = kept; if (k) { kept = null; clearTimeout(keptT); } const s = this.s = k || await getMic(); if (this.gone) return this.stop();
    await ready(this.ctx); if (this.gone) return this.stop();
    this.src = this.ctx.createMediaStreamSource(s); this.node = new AudioWorkletNode(this.ctx, 'nan-ear', { numberOfInputs: 1, numberOfOutputs: 1 });
    this.node.port.onmessage = (e) => { if (!this.gone) this.heard(e.data.pcm, e.data.loud); };
    // (plugged into the speakers through nothing at all, or some browsers never run it)
    this.off = this.ctx.createGain(); this.off.gain.value = 0; this.src.connect(this.node); this.node.connect(this.off); this.off.connect(this.ctx.destination);
    for (const t of s.getAudioTracks()) t.onended = () => { if (!this.gone && this.lost) this.lost(); }; this.open = true; if (this.deaf) this.hush(true);
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});      // (a phone's sound can stop for a moment as its microphone opens)
  }
  // (she's been knocked over or picked up, so her ear's out: the microphone hears nothing at all till it's back)
  hush(on) { this.deaf = on; if (this.s) for (const t of this.s.getAudioTracks()) t.enabled = !on; }
  stop() { this.gone = true; shut(this.s); try { if (this.src) this.src.disconnect(); if (this.node) { this.node.port.onmessage = null; this.node.port.postMessage(0); this.node.disconnect(); } if (this.off) this.off.disconnect(); } catch (e) {} this.s = this.src = this.node = this.off = this.heard = null;
    const c = this.ctx, wake = () => { if (c.state === 'interrupted' && !document.hidden) c.resume().catch(() => {}); }; if (this.open !== null) { this.open = null; wake(); if (APPLE) setTimeout(wake, 900); } }      // (an iPhone's own word for it. Paused, it's 'suspended', and that's left alone)
}

// ON A HEADSET'S TITLE PAGE: one line of writing in the corner across from the settings (moving nothing, over nothing), to be tapped. Only once they've been asked by Nan and never answered, and once they've said yes or no it's
// gone. (now: they've come out of VR with the question still up, so it's said what it's for)
export const askedYet = () => get('xm_nanasked') === '1', askedNow = () => put('xm_nanasked', '1');
export function titleNote(now = false) {
  const o = document.getElementById('nan-mic'); if (o && !now) return; if (o) o.remove(); const n = document.createElement('button'), out = () => document.body.classList.contains('in-vr'); n.id = 'nan-mic'; n.type = 'button'; n.hidden = true;      // (out: in there already, and it can't be seen)
  n.innerHTML = '<style>#nan-mic { position: fixed; left: calc(env(safe-area-inset-left) + 14px); top: calc(env(safe-area-inset-top) + 42px); z-index: 54; max-width: min(330px, calc(100vw - 96px)); text-align: left; min-height: 44px; padding: 8px 20px; border-radius: 22px; border: 1px solid rgba(255,255,255,0.35); background: rgba(14,26,56,0.94); color: #fff; font: 700 15px/1.3 var(--fb, sans-serif); box-shadow: 0 6px 18px rgba(0,0,0,0.4); } #nan-mic[hidden], body.in-vr #nan-mic, body:has(#settings:not([hidden])) #nan-mic, body:not(:has(#sc-title:not([hidden]))):not(:has(#ready-screen:not([hidden]))) #nan-mic { display: none; }</style><span></span>'; document.body.appendChild(n);
  let gone = 0; const say = (t, secs = 0) => { clearTimeout(gone); n.lastChild.textContent = t; n.hidden = !t; if (secs) gone = setTimeout(() => n.remove(), secs * 1000); }, tap = '🎤 Tap here if you\'d like to talk to Nan';
  const go = async () => { say('🎤 Tap Allow, so you can talk to Nan'); askedNow(); const r = await ask(); if (r === 'yes') say('👂 Nan can hear you now. In Free Roam, walk up to her and just talk', 9); else if (r === 'ask') say(tap); else if (r === 'no') say('That\'s fine. If you change your mind, it\'s in Settings: Talk to Nan', 9); else n.remove(); };
  n.addEventListener('click', () => { if (state() === 'ask') go(); });
  allowed().then(s => { if (s !== 'ask' || !wanted() || out()) { n.remove(); return; } if (now) go(); else if (askedYet()) say(tap); else n.remove(); });
}
// THE SWITCH IN SETTINGS: gives what to say under it, if anything
export async function flip(on) {
  if (!on) { want(false); return ''; } rest(0); if (await allowed() === 'yes') { want(true); return ''; }
  if (said === 'no') { want('no'); return navigator.mediaDevices ? 'The microphone\'s blocked for this page. Allow it in your browser\'s settings, then try again.' : 'This browser can\'t use the microphone.'; }
  const r = await ask(); if (r === 'yes') { want(true); return ''; } if (r === 'none') return 'No microphone found on this one.'; want(r === 'no' ? 'no' : false); return r === 'no' ? 'The microphone\'s blocked for this page. Allow it in your browser\'s settings, then try again.' : '';
}
// (?nancheck=1, and ?nan=: what happened, on the title page)
export function titleCheck(under) {
  const tell = (t) => { let c = document.getElementById('nan-check'); if (!c) { c = document.createElement('div'); c.id = 'nan-check'; c.className = 'tag'; c.style.marginTop = '8px'; under.appendChild(c); } c.textContent = t; };
  voiceReady.then(w => { if (w === 'wrong') tell('That voice word isn’t right.'); else if (w || other()) tell(other() ? '🎙️ Joan’s voice is on, on this device.' : '🎙️ Joan’s voice is off, on this device.'); if (/[?&]nancheck=1/.test(location.search)) check(tell); });
}
export function check(tell) {
  let bytes = 0, words = '', rate = '', done = false; const t0 = performance.now(), end = (t) => { if (done) return; done = true; clearTimeout(late); try { ws.close(1000); } catch (e) {} tell(t); };
  tell('Checking the line to Nan…'); const ws = new WebSocket(line(), 'convai'), late = setTimeout(() => end('LINE CHECK: nothing back in 15 seconds. ' + bytes + ' bytes'), 15000);
  ws.onopen = () => ws.send(JSON.stringify({ type: 'conversation_initiation_client_data', dynamic_variables: { opening: 'Hello, darling! I can hear you.', who: 'Tommy', who_note: 'Tommy is your grandson.', house: 'your park home at Sandy Bay' } }));
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.type === 'conversation_initiation_metadata') rate = m.conversation_initiation_metadata_event.agent_output_audio_format; else if (m.type === 'ping') ws.send(JSON.stringify({ type: 'pong', event_id: m.ping_event.event_id }));
    else if (m.type === 'audio') bytes += m.audio_event.audio_base_64.length * 0.75; else if (m.type === 'agent_response') words = m.agent_response_event.agent_response;
    if (bytes > 20000 && words) end('LINE CHECK: working. She said "' + words + '" (' + rate + ', ' + Math.round(bytes / 1000) + ' KB of voice, ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s)'); };
  ws.onclose = (e) => end('LINE CHECK: shut, ' + e.code + ' ' + (e.reason || '(no reason given)'));
}
