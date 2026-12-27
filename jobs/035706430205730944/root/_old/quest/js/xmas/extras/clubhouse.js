// EVERYTHING IN THE CLUBHOUSE THAT ISN'T THE BAR OR THE POOL TABLE: the darts, the televisions, the chairs, the lights and the rest of it do what they'd do (js/xmas/club_things.js
// and the club_*.js beside it). This is only the way in: nothing of theirs is fetched till you're walking up to the place, and it's all let go of when you've gone.
const NEAR = 5;      // (metres from its walls)
export default class {
  constructor(E) { this.E = E; this.C = null; this.busy = false; this.t = 0; this.sorry = 0; }
  update(dt) {
    const club = this.E.g.room.park && this.E.g.room.park.club; if (this.C && !this.C.lift.ok) this.close(); if (!club || club.state !== 'here') return; if (this.C) { this.C.update(dt); return; }
    if ((this.t -= dt) > 0) return; this.t = 0.3; const h = this.E.g.player.head, R = club.size || (club.size = club.group.worldToLocal(h.clone()).set(13.25, -9.8, 13.4)), [a, b] = club.local(h.x, h.z);
    if (!this.busy && this.sorry < 3 && a < R.x + NEAR && a > -NEAR && b > R.y - NEAR && b < R.z + NEAR) this.open(club);
  }
  async open(club) { this.busy = true; let C = null; try { const { ClubThings } = await import('../club_things.js'); if (this.dead || club.state !== 'here') return; C = new ClubThings(this.E, club); await C.load(); if (this.dead || !C.lift.ok) { C.dispose(); return; } this.C = C; } catch (e) { this.sorry++; console.warn('the clubhouse\'s things', e); if (C) try { C.dispose(); } catch (e2) { /* it never got going */ } } finally { this.busy = false; } }
  close() { const C = this.C; this.C = null; if (C) C.dispose(); }
  press(h, k) { return !!this.C && this.C.press(h, k); }
  tap(ray) { return !!this.C && this.C.tap(ray); }
  get word() { return this.C ? this.C.word : null; }
  sit() { return !!this.C && this.C.sit(); }
  reset() { if (this.C) this.C.reset(); }
  dispose() { this.dead = true; this.close(); }
}
