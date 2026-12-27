// THE OTHER HOUSE'S FILES, OPENED AND IN HAND (a headset). The house you're likeliest to want is got ready behind the title page and the hallway's cards. When it's finished and you're still
// choosing, the other one's files (its things, its floors and walls, its light) are fetched and unzipped too, so if it's that one you pick there's most of a second less to wait for. Only the
// bytes are kept: nothing's on the graphics chip, and nothing of the first house's is changed. Once you're in, or on anything but a headset, nothing's kept at all.
//   inHand(on)                 start keeping, or let the lot go
//   once(key, fn)              what fn() gives (a promise): the same one again, if it's been asked for since inHand(true)
//   unzipped(blob, fn)         the same, by the file it came from
let kept = null, opened = null;
export const inHand = (on) => { if (on === !!kept) return; kept = on ? new Map() : null; opened = on ? new WeakMap() : null; };
export const keeping = () => !!kept;      // (is anything opened now likely to be asked for again? sharper.js)
const hold = (M, k, fn) => { if (!M) return fn(); let p = M.get(k); if (!p) { p = fn(); M.set(k, p); p.catch(() => M.delete(k)); } return p; };
export const once = (key, fn) => hold(kept, key, fn), unzipped = (blob, fn) => hold(opened, blob, fn);
