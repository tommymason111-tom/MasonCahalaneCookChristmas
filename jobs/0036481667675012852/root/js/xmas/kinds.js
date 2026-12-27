// WHAT KIND OF PERSON EACH OF THEM IS: how they get about, how strong they are, and what they do about it if you hit them. Everybody at Sandy Bay who isn't family has one:
//
//   c.kind (npc.js Local) or kindOf(p) (one of a crowd: crowd.js; or just their id)  =  { type, strong, temper, how, with }
//      type     'walker' (nothing special), 'stick', 'frame' (a walking frame, or a rolling shopper), 'scooter' (sat on one, driving), 'pair' (two together), 'family' (one of a houseful)
//      strong   0..1. 0.15 goes flying if you breathe on them, 0.5 is anybody, 0.8 doesn't budge for a light one, 1 looks down at where you hit them, then slowly back up at you
//      temper   'fights' (comes for you), 'flees' (arms in the air, screaming), 'scolds' (stands there and tells you off), 'laughs' (thinks it's the best thing that's happened all week)
//      how      the way a fighter fights: 'boxer' (1910, moustache optional), 'kungfu', 'handbag', 'paper' (rolled up), 'stick' (whatever they walk with, waved and poked, never swung hard). Left out: not a fighter
//      with     the ids of who they're with: they step in for each other. withOf(c, list): the ones of those there now, out of list (npc.on, a crowd's all ...)
//   Always the same one for the same person (it's theirs: don't change it, copy it).
//   addKinds({ id: [temper, strong, how, type, ...with] })     whoever adds people says what kind they are (roundpark_people.js). Left out: worked out from the id, the same every time
//
// Not a big man in the lot of them who's as strong as Olive. They're nobody's victims, and it's all bonks and stars.
const S = 'scolds', F = 'fights', R = 'flees', L = 'laughs', TABLE = {
  // the neighbours (npc_people.js)
  hettie: [R, 0.3], ivy: [S, 0.7], len: [S, 0.55], harold: [R, 0.35], queenie: [F, 0.85, 'boxer'], cyril: [L, 0.6], marge: [F, 0.45, 'handbag', 'walker', 'olive'], olive: [F, 1, 'kungfu', 'walker', 'marge'], clive: [R, 0.4, '', 'walker', 'norman'], norman: [R, 0.2, '', 'walker', 'clive'],
  pearl: [L, 0.9, '', 'walker', 'reg'], reg: [S, 0.5, '', 'walker', 'pearl'], winnie: [F, 0.35, 'paper'],
  // out for a walk (walkers_people.js)
  barry: [R, 0.4], dot: [F, 0.7, 'kungfu'], wilf: [S, 0.45], maureen: [R, 0.3], geoff: [L, 0.5], pam: [S, 0.4], des: [L, 0.55],
  // the clubhouse on Christmas afternoon (club_folk.js)
  cb_vince: [R, 0.5], cb_sheila: [F, 0.55, 'handbag'], cb_roy: [L, 0.8], cb_stan: [S, 0.3], cb_doreen: [S, 0.4], cb_lou: [R, 0.45], cb_monty: [S, 0.45], cb_beryl: [F, 0.4, 'paper'], cb_gordon: [R, 0.6], cb_eileen: [S, 0.35], cb_percy: [L, 0.3], cb_nora: [L, 0.25],
  cb_alf: [L, 0.75, '', 'walker', 'cb_mavis'], cb_mavis: [F, 0.6, 'handbag', 'walker', 'cb_alf'], cb_derek: [R, 0.35], cb_bert: [F, 0.7, 'boxer', 'walker', 'cb_gwen'], cb_gwen: [L, 0.95, '', 'walker', 'cb_bert'], cb_trish: [L, 0.5], cb_sid: [S, 0.3], cb_brenda: [F, 0.55, 'paper'], cb_lionel: [R, 0.25], cb_elsie: [S, 0.2],
  cb_winston: [F, 0.6, 'boxer', 'pair', 'cb_val'], cb_val: [S, 0.4, '', 'pair', 'cb_winston'], cb_frank: [R, 0.65, '', 'pair', 'cb_peggy'], cb_peggy: [F, 0.8, 'handbag', 'pair', 'cb_frank'], cb_maeve: [L, 0.65], cb_hugh: [R, 0.35], cb_glenda: [S, 0.6], cb_ken: [S, 0.7], cb_babs: [R, 0.3], cb_terry: [R, 0.45], cb_joyce: [F, 0.3, 'kungfu'],
  cb_jan: [R, 0.35, '', 'walker', 'cb_sue', 'cb_tony'], cb_sue: [S, 0.4, '', 'walker', 'cb_jan', 'cb_tony'], cb_tony: [L, 0.55, '', 'walker', 'cb_jan', 'cb_sue'], cb_bridie: [S, 0.35, '', 'walker', 'cb_fay'], cb_fay: [R, 0.25, '', 'walker', 'cb_bridie'], cb_gus: [S, 0.75, '', 'pair', 'cb_rosa'], cb_rosa: [L, 0.35, '', 'pair', 'cb_gus'],
};
const MADE = new Map(), TEMPERS = [F, R, S, L, S, L, F, R], HOWS = ['boxer', 'kungfu', 'handbag', 'paper'];
export function addKinds(o) { for (const id in o) { TABLE[id] = o[id]; MADE.delete(id); } }
export function kindOf(c) {
  const id = typeof c === 'string' ? c : (c.P && c.P.id) || c.id; let k = MADE.get(id); if (k) return k; let t = TABLE[id];
  // (nobody's said: a number out of their id decides, so they're the same person every time you meet them)
  if (!t) { let n = 7; for (let i = 0; i < id.length; i++) n = (n * 31 + id.charCodeAt(i)) >>> 0; n ^= n >>> 13; t = [TEMPERS[n % 8], 0.25 + (n >>> 4) % 60 / 100, HOWS[(n >>> 11) % 4]]; }
  const [temper, strong, how, type = 'walker', ...w] = t; MADE.set(id, k = { type, strong, temper, how: temper === F ? how || 'boxer' : '', with: w }); return k;
}
export const withOf = (c, list) => { const W = kindOf(c).with; return W.length ? list.filter(q => q !== c && W.includes((q.P && q.P.id) || q.id)) : []; };
