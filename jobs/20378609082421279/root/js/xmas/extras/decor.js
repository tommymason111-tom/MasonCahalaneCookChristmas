// CHRISTMAS ROUND SANDY BAY. The clubhouse's decorations go up with the clubhouse itself (club_deck.js), a bit a picture, while you're still on your way there; they're let go of when it is.
// Nothing at all's fetched at Nan's old house, and nothing's drawn while you're nowhere near.
import { T, tick } from '../decor_look.js';

export default class {
  constructor(E) { this.E = E; this.C = null; this.busy = false; this.sorry = 0; this.t = 0; }
  update(dt) {
    const g = this.E.g, park = g.room.park, club = park && park.club; if (!park) return; const day = typeof window !== 'undefined' && window.XM && window.XM.day; T.uDark.value = typeof day === 'number' ? day : day && typeof day.night === 'number' ? day.night : 0;
    if (this.C && !this.C.wanted) this.close(); if (club && club.state === 'here' && !this.C && !this.busy && this.sorry < 3) this.open(club); if (this.C && club.near) { tick(dt); this.C.update(dt, g.player.head); } }
  async open(club) { this.busy = true; let D = null; try { const { ClubDeck } = await import('../club_deck.js'); if (this.dead || club.state !== 'here') return; D = new ClubDeck(club); if (await D.load() && !this.dead) { this.C = D; D = null; } } catch (e) { this.sorry++; console.warn('the clubhouse\'s decorations', e); } finally { this.busy = false; if (D) D.dispose(); } }
  close() { const C = this.C; this.C = null; if (C) C.dispose(); }
  get ready() { return !!this.C; }
  dispose() { this.dead = true; this.close(); }
}
