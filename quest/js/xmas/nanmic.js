// TALK TO NAN, the microphone's side of it (the conversation itself: nantalk.js). Only ever loaded on the Quest test page (/quest/).
//   allowed()     has this browser said yes to the microphone? ('yes', 'ask' or 'no')
//   ask()         ask for it. Only from a tap: it's best done on the title screen, before the headset goes into VR
//   Mic           the microphone while Nan can hear you: 16 kHz, one voice, a tenth of a second at a time. Shut (and its light out) the rest of the time
// Nothing's kept, and nothing leaves the device but what nantalk.js sends while she's listening.
let said = null;      // (what the browser's told us on this visit: an iPhone won't say beforehand)
const ON = 'xm_nantalk';
export const wanted = () => { try { return localStorage.getItem(ON) !== '0'; } catch (e) { return true; } };
export const want = (on) => { try { localStorage.setItem(ON, on ? '1' : '0'); } catch (e) {} };
const LIKE = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } };

export async function allowed() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return 'no';
  if (said) return said;
  try { const p = await navigator.permissions.query({ name: 'microphone' }); return p.state === 'granted' ? 'yes' : p.state === 'denied' ? 'no' : 'ask'; } catch (e) { return 'ask'; }
}
export async function ask() {
  try { const s = await navigator.mediaDevices.getUserMedia(LIKE); for (const t of s.getTracks()) t.stop(); said = 'yes'; }
  catch (e) { said = e && /NotAllowed|Security/.test(e.name) ? 'no' : null; if (!said) return 'none'; }
  return said;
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

// THE BUTTON ON THE TITLE SCREEN: the browser asks once, here, and not in the middle of a game with a headset on
export function titleButton(under) {
  if (!under || document.getElementById('nan-mic')) return;
  const b = document.createElement('button'); b.id = 'nan-mic'; b.className = 'big'; b.type = 'button'; b.style.marginTop = '10px';
  const n = document.createElement('div'); n.className = 'tag'; n.style.marginTop = '8px'; let st = 'ask';
  const show = () => { const on = st === 'yes' && wanted();
    b.textContent = st === 'no' ? '🎤 Microphone blocked' : on ? '👂 Nan can hear you: ON' : '🎤 Talk to Nan: turn on';
    n.textContent = st === 'no' ? 'Allow the microphone for this site in your browser settings, then open the page again.'
      : on ? 'Free Roam: walk up to Nan, look at her and talk. The mic is only live while the ear is over her head. Tap to turn off.'
      : 'Test: have a chat with Nan, out loud. Your voice goes to ElevenLabs to be understood, only while she’s listening.'; };
  b.addEventListener('click', async () => { if (st === 'yes') want(!wanted()); else { b.disabled = true; const r = await ask(); b.disabled = false; if (r === 'none') { b.textContent = '🎤 No microphone found'; return; } st = r; if (r === 'yes') want(true); } show(); });
  under.appendChild(b); under.appendChild(n); show(); allowed().then(s => { st = s; show(); });
}
