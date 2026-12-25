// WHAT THE ARMY'S MACHINES ARE MADE OF (army_air.js): the bits of each, what's fixed to what and where, where people sit in it, and where a hero's hand gets hold of it. Ours: no real maker's, and the made-up force's badge (C.A.P.E.) on them.
//   Its own space: nought is its middle; it faces +z; its left is +x; up is +y. Metres. The helicopter's 8 m long, the jet 8.4, the truck 5.9: small enough to swing round your head
//   part: { id, up (what it's fixed to), at (its joint, in that), limb (what the heroes' powers know it as: raid_powers.js), box (the room it takes up), n (which way through it's quickest cut), out (which way it comes off), thick (seconds of laser to get through it) }
const part = (id, up, at, limb, box, o = {}) => ({ id, up, at, limb, box, n: null, out: null, thick: 0.8, ...o });
const two = (f) => [...f('L', 1), ...f('R', -1)], side = (k, x0, y0, z0, x1, y1, z1) => (k > 0 ? [x0, y0, z0, x1, y1, z1] : [-x1, y0, z0, -x0, y1, z1]);
const number = (L) => { const n = new Map(L.map((p, i) => [p.id, i])); for (const p of L) p.up = p.up == null ? -1 : n.get(p.up); return L; };

export const KINDS = {
  heli: { name: 'helicopter', tall: 3.0, r: 4.3, mass: 1.6, hp: 4, flies: true, give: 0.75, foot: -1.72, waist: [0, 0.1, -1.55], top: 1.5,
    joint: { head: 'rotor', armL: 'podL', armR: 'podR', legL: 'tail', legR: 'skidR' },
    parts: number([
      part('body', null, [0, 0, 0], 'body', [-0.92, -1.0, -1.75, 0.92, 1.0, 2.15], { thick: 1.7 }),
      part('tail', 'body', [0, 0.42, -1.6], 'legL', [-0.34, -0.38, -3.0, 0.34, 0.5, 0.1], { n: [0, 0, 1], out: [0, 0, -1], thick: 0.7 }),
      part('fin', 'tail', [0, 0.12, -2.95], 'legL', [-1.05, -0.62, -0.85, 1.05, 1.25, 0.25], { n: [0, 1, 0.3], out: [0, 0, -1], thick: 0.6 }),
      part('fan', 'fin', [0.2, 0.72, -0.42], 'legL', [-0.05, -0.62, -0.62, 0.1, 0.62, 0.62], { n: [1, 0, 0], out: [1, 0, 0], thick: 0.4 }),
      part('rotor', 'body', [0, 1.0, 0.1], 'head', [-0.32, -0.12, -0.32, 0.32, 0.62, 0.32], { n: [0, 1, 0], out: [0, 1, 0], thick: 0.6 }),
      part('blades', 'rotor', [0, 0.46, 0], 'head', [-3.75, -0.08, -3.75, 3.75, 0.1, 3.75], { n: [1, 0, 0], out: [0, 1, 0], thick: 0.4 }),
      ...two((s, k) => [part('skid' + s, 'body', [0.62 * k, -0.92, 0.1], 'legR', side(k, -0.1, -0.8, -1.5, 0.42, 0.05, 1.75), { n: [0, 1, 0], out: [0, -1, 0], thick: 0.6 }),
        part('pod' + s, 'body', [0.9 * k, -0.2, 0.05], 'arm' + s, side(k, -0.05, -0.42, -0.75, 0.82, 0.14, 0.95), { n: [1, 0, 0], out: [k, 0, 0], thick: 0.6 })]),
      part('gun', 'body', [0, -0.92, 1.5], 'body', [-0.24, -0.4, -0.25, 0.24, 0.05, 0.95], { n: [0, 1, 0], out: [0, -1, 0], thick: 0.5 })]),
    seats: [{ id: 'pilot', kind: 'pilot', at: [0.36, -0.2, 1.15] }, { id: 'doorL', kind: 'door', at: [0.74, -0.42, -0.35], turn: Math.PI / 2 }, { id: 'doorR', kind: 'door', at: [-0.74, -0.42, -0.35], turn: -Math.PI / 2 }, { id: 'ropeL', kind: 'rope', at: [1.0, 0.55, -0.35] }, { id: 'ropeR', kind: 'rope', at: [-1.0, 0.55, -0.35] }],
    eject: [[0.36, 0, 1.15], [-0.36, 0, 1.15]] },
  jet: { name: 'jet', tall: 1.6, r: 4.4, mass: 1.3, hp: 2, flies: true, give: 1.35, foot: -0.7, waist: [0, 0, -1.0], top: 0.9,
    joint: { head: 'canopy', armL: 'wingL', armR: 'wingR', legL: 'finL', legR: 'finR' },
    parts: number([
      part('body', null, [0, 0, 0], 'body', [-0.78, -0.55, -1.1, 0.78, 0.52, 4.3], { thick: 1.4 }),
      part('tail', 'body', [0, 0, -1.1], 'body', [-0.86, -0.5, -2.95, 0.86, 0.5, 0.05], { n: [0, 0, 1], out: [0, 0, -1], thick: 0.9 }),
      part('canopy', 'body', [0, 0.36, 1.35], 'head', [-0.34, -0.06, -0.1, 0.34, 0.44, 1.75], { n: [0, 1, 0], out: [0, 1, 0], thick: 0.5 }),
      ...two((s, k) => [part('wing' + s, 'body', [0.7 * k, 0.02, -0.35], 'arm' + s, side(k, -0.05, -0.12, -1.35, 2.5, 0.14, 1.45), { n: [1, 0, 0], out: [k, 0, 0], thick: 0.55 }),
        part('rack' + s, 'wing' + s, [1.55 * k, -0.08, 0.05], 'arm' + s, [-0.12, -0.34, -1.0, 0.12, 0.04, 1.15], { n: [0, 0, 1], out: [0, -1, 0], thick: 0.4 }),
        part('fin' + s, 'tail', [0.52 * k, 0.32, -1.45], 'leg' + s, side(k, -0.1, -0.05, -1.05, 0.5, 1.35, 0.85), { n: [0, 1, 0], out: [k * 0.4, 1, 0], thick: 0.45 }),
        part('stab' + s, 'tail', [0.8 * k, -0.02, -2.0], 'leg' + s, side(k, -0.05, -0.06, -1.15, 1.3, 0.08, 0.6), { n: [1, 0, 0], out: [k, 0, 0], thick: 0.45 })])]),
    seats: [], eject: [[0, 0.35, 2.2]] },
  truck: { name: 'armoured truck', tall: 2.6, r: 3.4, mass: 2.2, hp: 4, flies: false, give: 0.45, foot: -1.2, waist: [0, 0, 0.55], top: 1.35,
    joint: { head: 'gun', armL: 'doorL', armR: 'doorR', legL: 'backL', legR: 'backR' },
    parts: number([
      part('body', null, [0, 0, 0], 'body', [-1.08, -0.78, -2.75, 1.08, 1.2, 2.55], { thick: 1.8 }),
      part('gun', 'body', [0, 1.18, -0.35], 'head', [-0.42, -0.04, -0.5, 0.42, 0.62, 1.25], { n: [0, 1, 0], out: [0, 1, 0], thick: 0.6 }),
      part('bumper', 'body', [0, -0.42, 2.5], 'body', [-1.12, -0.34, -0.12, 1.12, 0.42, 0.42], { n: [0, 0, 1], out: [0, 0, 1], thick: 0.7 }),
      ...two((s, k) => [part('door' + s, 'body', [1.04 * k, 0.2, 1.42], 'arm' + s, side(k, -0.09, -0.72, -1.02, 0.1, 0.72, 0.02), { n: [0, 1, 0], out: [k, 0, 0.3], thick: 0.6 }),
        part('back' + s, 'body', [1.0 * k, 0.2, -2.74], 'leg' + s, side(k, -0.99, -0.72, -0.1, 0.04, 0.9, 0.08), { n: [0, 1, 0], out: [k * 0.3, 0, -1], thick: 0.6 }),
        part('front' + s, 'body', [0.9 * k, -0.68, 1.75], 'body', [-0.2, -0.52, -0.52, 0.2, 0.52, 0.52], { n: [1, 0, 0], out: [k, 0, 0], thick: 0.6 }),
        part('rear' + s, 'body', [0.9 * k, -0.68, -1.65], 'body', [-0.2, -0.52, -0.52, 0.2, 0.52, 0.52], { n: [1, 0, 0], out: [k, 0, 0], thick: 0.6 })])]),
    seats: [{ id: 'driver', kind: 'pilot', at: [0.48, -0.12, 1.0] }, { id: 'mate', kind: 'pilot', at: [-0.48, -0.12, 1.0] }, ...[[1, -0.9], [-1, -0.9], [1, -1.9], [-1, -1.9]].map(([k, z], i) => ({ id: 'bench' + i, kind: 'bench', at: [0.66 * k, -0.28, z], turn: -k * Math.PI / 2 }))],
    eject: [[0.48, 0, 1.0], [-0.48, 0, 1.0]] },
  // whoever was flying it, or driving it: helmet, boiler suit, and a parachute when they want one. (Nought is their middle)
  crew: { name: 'pilot', tall: 1.75, r: 1, parts: number([part('torso', null, [0, 0, 0], 'body', [-0.2, -0.12, -0.17, 0.2, 0.48, 0.15]), part('head', 'torso', [0, 0.48, 0.01], 'head', [-0.15, 0, -0.17, 0.15, 0.34, 0.17]),
    ...two((s, k) => [part('arm' + s, 'torso', [0.24 * k, 0.4, 0], 'arm' + s, [-0.08, -0.62, -0.08, 0.08, 0.07, 0.09]), part('leg' + s, 'torso', [0.1 * k, -0.1, 0], 'leg' + s, [-0.09, -0.82, -0.1, 0.09, 0.04, 0.17])]), part('chute', null, [0, 0.4, 0], 'body', [-2.1, 0, -2.1, 2.1, 4.9, 2.1])]) },
  // what they fire (as good as a toy, and he can catch it), the ropes, and what's left of anything that's gone bang
  odds: { name: 'odds', tall: 1, r: 1, parts: number([part('rocket', null, [0, 0, 0], 'body', [-0.13, -0.13, -0.5, 0.13, 0.13, 0.5]), part('rope', null, [0, 0, 0], 'body', [-0.02, -1, -0.02, 0.02, 0, 0.02]), part('panel', null, [0, 0, 0], 'body', [-0.34, -0.03, -0.24, 0.34, 0.03, 0.24]), part('rib', null, [0, 0, 0], 'body', [-0.05, -0.05, -0.55, 0.05, 0.05, 0.55]), part('lump', null, [0, 0, 0], 'body', [-0.2, -0.16, -0.24, 0.2, 0.16, 0.24]), part('sheet', null, [0, 0, 0], 'body', [-0.2, -0.02, -0.38, 0.2, 0.02, 0.38])]) },
};
for (const K of Object.values(KINDS)) { K.n = K.parts.length; K.at = Object.fromEntries(K.parts.map((p, i) => [p.id, i])); }
