// TALK TO NAN, the microphone's side of it (the conversation itself: nantalk.js). Only ever loaded on the Quest test page (/quest/).
// THERE'S NO BUTTON TO TALK (the owner: you just walk up and talk). The browser has to be told yes to the microphone once, and it asks by itself as the page opens.
//   allowed()     has this browser said yes to the microphone? ('yes', 'ask' or 'no')      state(): the same, as last heard, straight away
//   ask()         have the browser ask. (On the title screen: once a headset's in VR it's too late to see it)
//   Mic           the microphone while Nan can hear you: 16 kHz, one voice, a tenth of a second at a time. Shut (and its light out) the rest of the time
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
let said = null, watching = false;      // (what the browser's told us on this visit: an iPhone won't say beforehand)
const ON = 'xm_nanears';
export const wanted = () => { try { return localStorage.getItem(ON) !== '0'; } catch (e) { return true; } };
export const want = (on) => { try { localStorage.setItem(ON, on ? '1' : '0'); } catch (e) {} };
const LIKE = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } };

export const state = () => said || 'ask';
export async function allowed() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return said = 'no';
  if (said === 'yes') return said;
  try { const p = await navigator.permissions.query({ name: 'microphone' }), hear = () => { said = p.state === 'granted' ? 'yes' : p.state === 'denied' ? 'no' : said === 'yes' ? 'yes' : null; }; hear(); if (!watching) { watching = true; p.onchange = hear; } } catch (e) {}
  return state();
}
let asking = null;
export function ask() {
  return asking || (asking = (async () => { try { const s = await navigator.mediaDevices.getUserMedia(LIKE); for (const t of s.getTracks()) t.stop(); said = 'yes'; return said; }
    catch (e) { if (!e || !/NotAllowed|Security/.test(e.name)) return 'none'; said = null; const s = await allowed(); return s === 'yes' ? 'no' : s; } finally { asking = null; } })());      // ('ask': waved away, not refused)
}

// off the main thread: whatever the device records at, brought down to 16 kHz (each number the average of the ones it stands for), 1600 at a time
const WORK = `registerProcessor('nan-ear', class extends AudioWorkletProcessor {
  constructor() { super(); this.k = sampleRate / 16000; this.b = new Int16Array(1600); this.n = 0; this.at = 0; this.sum = 0; this.c = 0; this.e = 0; }
  process(ins) { const x = ins[0] && ins[0][0]; if (!x) return true;
    for (let i = 0; i < x.length; i++) { this.sum += x[i]; this.c++; this.at += 1; if (this.at >= this.k) { this.at -= this.k; const v = Math.max(-1, Math.min(1, this.sum / this.c)); this.sum = 0; this.c = 0; this.e += v * v; this.b[this.n++] = v * 32767;
      if (this.n === 1600) { const o = this.b; this.port.postMessage({ pcm: o.buffer, loud: Math.sqrt(this.e / 1600) }, [o.buffer]); this.b = new Int16Array(1600); this.n = 0; this.e = 0; } } }
    return true; } });`;
let made = null;      // (the worklet's once a sound context)

export class Mic {
  constructor(ctx, heard) { this.ctx = ctx; this.heard = heard; this.open = false; this.gone = false; }
  async start() {
    const s = await navigator.mediaDevices.getUserMedia(LIKE); said = 'yes'; this.s = s; if (this.gone) return this.stop();
    if (made !== this.ctx) { const u = URL.createObjectURL(new Blob([WORK], { type: 'text/javascript' })); try { await this.ctx.audioWorklet.addModule(u); made = this.ctx; } finally { URL.revokeObjectURL(u); } }
    if (this.gone) return this.stop();
    this.src = this.ctx.createMediaStreamSource(s); this.node = new AudioWorkletNode(this.ctx, 'nan-ear', { numberOfInputs: 1, numberOfOutputs: 1 });
    this.node.port.onmessage = (e) => { if (!this.gone) this.heard(e.data.pcm, e.data.loud); };
    // (plugged into the speakers through nothing at all, or some browsers never run it)
    this.off = this.ctx.createGain(); this.off.gain.value = 0; this.src.connect(this.node); this.node.connect(this.off); this.off.connect(this.ctx.destination);
    for (const t of s.getAudioTracks()) t.onended = () => { if (!this.gone && this.lost) this.lost(); }; this.open = true;
  }
  stop() { this.gone = true; this.open = false; if (this.s) for (const t of this.s.getTracks()) { t.onended = null; t.stop(); } try { if (this.src) this.src.disconnect(); if (this.node) { this.node.port.onmessage = null; this.node.disconnect(); } if (this.off) this.off.disconnect(); } catch (e) {} this.s = this.src = this.node = this.off = null; }
}

// ON THE TITLE SCREEN: a line of writing, not a button. It asks for the microphone by itself, and only needs a tap if that was waved away, or to turn her ears off
export function titleNote(under) {
  if (!under || document.getElementById('nan-mic')) return; const n = document.createElement('div'); n.id = 'nan-mic'; n.className = 'tag'; n.style.cssText = 'margin-top:12px;min-height:44px;cursor:pointer'; let none = false, word = null; voiceReady.then(w => { word = w; show(); });
  const show = () => { const s = state(); n.textContent = none ? '🎤 No microphone found, so Nan can’t hear you on this one.' : s === 'no' ? '🎤 The microphone’s blocked for this site. Allow it in your browser settings, then open the page again.'
    : s !== 'yes' ? '🎤 Tap Allow when it asks, so Nan can hear you. (Missed it? Tap here.)' : !wanted() ? '🔇 Nan can’t hear you. Tap here to turn her ears back on.' : '👂 Nan can hear you: in Free Roam, walk up to her and just talk. What you say goes to ElevenLabs, only while the green ear’s showing. Tap here to turn it off.'; if (word === 'wrong') n.textContent += ' (That voice word isn’t right.)'; else if (other()) n.textContent += ' 🎙️ Joan’s voice is on, on this device.'; };
  const go = async () => { const r = await ask(); none = r === 'none'; show(); };
  n.addEventListener('click', () => { if (state() === 'yes') { want(!wanted()); show(); } else go(); });
  under.appendChild(n); show(); allowed().then(s => { show(); if (s === 'ask' && wanted()) go(); });
  const play = document.getElementById('btn-play'); if (play) play.addEventListener('click', () => { if (state() === 'ask' && wanted() && !none) go(); });
  if (/[?&]nancheck=1/.test(location.search)) voiceReady.then(() => check((t) => { let c = document.getElementById('nan-check'); if (!c) { c = document.createElement('div'); c.id = 'nan-check'; c.className = 'tag'; c.style.marginTop = '8px'; under.appendChild(c); } c.textContent = t; }));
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
