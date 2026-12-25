// A SOUND THAT'S HEARD ALL THE TIME (feet: half a dozen of them running at him is twenty steps a second, a dozen little machines made for each and thrown away). So it's made a few times over the once, by the very same recipe, and then it's only played.
//   play = baked(recipe (ctx, noise, to, when) -> how long, secs)      play(B from fxBus, to, when) -> how long. (The first few times, before they're made, it's done the old way)
const MANY = 6;
export function baked(make, secs) {
  let L = null; const Off = typeof window !== 'undefined' && (window.OfflineAudioContext || window.webkitOfflineAudioContext);
  const cook = async (B) => { L = []; if (!Off) return; try { for (let i = 0; i < MANY; i++) { const o = new Off(1, Math.ceil(B.ctx.sampleRate * secs), B.ctx.sampleRate); make(o, B.noise, o.destination, 0); L.push(await o.startRendering()); } } catch (e) { L.length = 0; } };
  return (B, to, t) => { if (!L) cook(B); if (!L.length) return make(B.ctx, B.noise, to, t); const s = B.ctx.createBufferSource(); s.buffer = L[Math.random() * L.length | 0]; s.playbackRate.value = 0.96 + Math.random() * 0.08; s.connect(to); s.start(t); return secs; };
}
