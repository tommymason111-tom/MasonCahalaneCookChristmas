// SOMEBODY PICKED UP AND THROWN BEFORE ANYBODY'S LOOKING (a phone). The first time the browser runs any piece of the game it's slow at it. A headset does all this behind the hallway (main.js, rehearse);
// on a phone the first person you grabbed, threw or slapped was the first there'd ever been, each of them a picture up to twice as long as the rest. practise.js throws seven bodies about, but they've no
// faces, clothes, tempers or house. So, while the menu's up, two of the family are picked up, carried, thrown and hit, just as you'd do it, with nothing drawn and not a sound, and put back as they were
//   limp({ g, who, ctx, on, next, inside, back })   g: the game. who: the family there are. ctx: what everybody's update is told. on(): is there still time? next(): the next picture it may have
//                                                   inside(list): nobody through a wall (main.js, keepInside). back(c, x, z, yaw): stood up again. Gives back how many pictures it had, or 0 if it was stopped
//   limpOver()                                      LET'S GO: whoever's in the air is stood back where they were, there and then (so main.js can put them where they're wanted, and nothing's waited for)
import * as THREE from 'three';
import { Character } from '../character.js'; import { Carry } from './games.js';
let done = false, undo = null, stop = false; const DT = 1 / 60, HOLD = 5, FLY = 9;
export function limpOver() { stop = true; const u = undo; undo = null; if (u) u(); }
export async function limp({ g, who, ctx, on, next, inside, back }) {
  if (done || undo || !who.length || !on()) return 0; stop = false; const hush = () => {}, gate = Character.sayGate, no = () => false, v = new THREE.Vector3(), w = new THREE.Vector3(); let n = 0;
  // (the real way of carrying somebody, but your own hand knows nothing about it, and there's no whoosh and no GOT YOU!)
  const G = Object.create(g, { sfx: { value: hush }, words: { value: { show: hush } }, player: { value: Object.create(g.player, { swingHand: { value: null }, gripWorld: { value: null, writable: true }, extraCurl: { value: null, writable: true }, extraPose: { value: null, writable: true } }) } });
  const C = new Carry(G), more = async () => { n++; await next(); return !stop && on(); }, quietly = (fn) => { Character.sayGate = no; try { fn(); } finally { Character.sayGate = gate; } };
  const go = (c) => { g.physics.step(DT, false); inside([c]); C.update(DT); quietly(() => c.update(DT, ctx)); };
  try { for (const c of who.slice(0, 2)) { if (!await more()) return 0; const r = c.rag.root, was = [r.x, r.z, c.rag.yaw], kept = { state: c.state, stateT: c.stateT, hits: c.hits, nextMove: c.nextMove, onEvent: c.onEvent, quietT: c.quietT };
      undo = () => { if (C.who) C.drop(); C.dispose(); back(c, ...was); Object.assign(c, kept); c.grabbedBy = 0; c.pendingLine = c.flinchDir = null; c.slapCool = 0; for (const s of c.stars || []) s.visible = false; };
      c.onEvent = null; c.state = 'idle'; C.holdPoint(v); c.rag.placeAt(v.x, v.z, 0); const p = c.rag.parts.head || c.rag.list[0], tap = (x, y, z) => { const q = p.body.position; quietly(() => c.slap(p, v.set(q.x, q.y, q.z), w.set(x, y, z))); };
      go(c); if (!await more()) return 0; tap(1.2, 0.3, -0.6); for (let i = 0; i < 2; i++) { go(c); if (!await more()) return 0; }      // (a nudge, stood up)
      quietly(() => C.grab(c)); for (let i = 0; i < HOLD; i++) { go(c); if (!await more()) return 0; }
      w.set(g.player.fwd.x, 0, g.player.fwd.z).normalize(); quietly(() => C.launch(w.x, w.z, 4, 3.2)); c.slapCool = 0;
      for (let i = 0; i < FLY; i++) { if (i === 4) tap(1.5, 0.5, -1.5); go(c); if (!await more()) return 0; }
      const u = undo; undo = null; u(); }
    done = true; return n; }
  finally { if (!stop) { const u = undo; undo = null; if (u) u(); } }
}
