// TEDDY'S VOICE: a real dog's bark, growl, whine and the rest (assets/sounds/teddy/), each from where he is, a little higher or lower every time so no
// two are quite the same, and his mouth going with them. They're fetched the first time he's got something to say, not before; until they're here (or if
// they can't be had) his barks are the game's own made-up ones
import * as THREE from 'three';
import { audioCtx, decodeClip, playBuffer, rush } from '../audio.js';

/*<files>*/const FILES = {"bark1.mp3": "842cf876fd", "bark2.mp3": "95b44eb233", "bark3.mp3": "499e292d0a", "barks.mp3": "bea7e9eb7d", "barks2.mp3": "098876d560", "growl1.mp3": "583677ac11", "growl2.mp3": "245daa203c", "pant.mp3": "0cf89344f0", "sniff.mp3": "eb989e9c3c", "whine.mp3": "c67013fc6e", "yip.mp3": "7ef28c0055"};/*</files>*/      // (filled in by tools/teddy/prints.py: each file's fingerprint, so sw.js can keep it on the device)
// how loud (he's only a little dog, and he's indoors), and the moments in each when his mouth opens (seconds)
const CLIPS = { bark1: [0.21, [0]], bark2: [0.20, [0.02]], bark3: [0.19, [0]], barks: [0.20, [0, 0.26, 0.92]], barks2: [0.21, [0.02, 0.31]], yip: [0.17, [0.08]], growl1: [0.17], growl2: [0.15], whine: [0.17], pant: [0.42], sniff: [0.5] };
const ONE = ['bark1', 'bark2', 'bark3', 'bark1', 'bark2', 'yip'], got = new Map(); let asked = false;
const pick = (a, not) => { let x; do x = a[(Math.random() * a.length) | 0]; while (x === not && a.length > 1); return x; };
function load() {
  if (asked || !audioCtx()) return; asked = true; const names = Object.keys(CLIPS);
  const next = async () => { for (let n; (n = names.shift());) try { const r = await fetch('./assets/sounds/teddy/' + n + '.mp3' + (FILES[n + '.mp3'] ? '?v=' + FILES[n + '.mp3'] : '')); if (r.ok) { const b = await decodeClip(await r.arrayBuffer()); if (b) got.set(n, b); } } catch (e) {} }; next(); next();
}

export class Voice {
  constructor(td, sfx) { this.td = td; this.sfx = sfx; this.was = null; this.due = []; this.t = 0; this.quiet = 0; }      // (sfx: the game's made-up sounds)
  // name: one of the clips, or 'bark' (any one bark), 'growl' (either). Gives how long it lasts, or 0 if it couldn't be played
  say(name, vol = 1, at = null) {
    load(); const n = name === 'bark' ? pick(ONE, this.was) : name === 'growl' ? pick(['growl1', 'growl2'], this.was) : name, b = got.get(n), c = CLIPS[n], bark = /^(bark|yip)/.test(n), B = this.td.body; if (!c) return 0; this.was = n;
    const rate = (0.95 + Math.random() * 0.11) * (1 + (rush.voice * rush.giant - 1) * 0.6), p = at || this.td.headPos(HEAD);
    if (!b) { if (!bark) return 0; this.sfx('bark', p, 0.4 * vol); B.act('bark', { again: true }); return 0.4; }
    if (c[1]) { this.due.length = 0; for (const s of c[1]) this.due.push(this.t + s / rate); }
    return playBuffer(b, p, c[0] * vol, null, false, rate);
  }
  get ready() { return got.size > 0; }
  update(dt) { this.t += dt; const d = this.due; while (d.length && d[0] <= this.t) { d.shift(); this.td.body.act('bark', { again: true }); } }
}
const HEAD = new THREE.Vector3();
