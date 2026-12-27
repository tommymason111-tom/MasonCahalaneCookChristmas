// LETTING GO (phones and headsets): a picture the game draws for itself is a canvas on the page and a copy on the graphics
// chip. Once it's on the chip the page's one isn't looked at again, but it stays for as long as the texture does: around
// 150 MB of them in Nan's house. These let it go. Computers keep theirs (there's room, and they can put the chip's back).
import { PHONE, quality } from './quality.js';
export const SMALL_DEVICE = PHONE || quality.buildTier === 'medium' || quality.buildTier === 'low';
// a canvas that was only for working something out: its room given back now, not whenever the browser gets round to it
export const letGo = (c) => { try { c.width = c.height = 1; } catch (e) {} };
// a finished picture (never drawn on again): its canvas let go of the moment it's on the chip
export function letGoAfterUpload(tex) {
  if (!SMALL_DEVICE || !tex || !tex.image || !tex.image.getContext) return;
  tex.onUpdate = () => { const im = tex.image; tex.onUpdate = null; if (!im || !im.getContext) return; tex.source.data = { width: im.width, height: im.height }; tex.userData.letGo = true; letGo(im); };
}
