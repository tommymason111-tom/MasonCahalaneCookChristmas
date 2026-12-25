// the wrist card in the pretend headset
module.exports = async (o) => { const { pg, run, errors } = await require('./ct_kit.js')(o, { vr: true, tag: 'wb' });
  await run(async () => { const S = CT.say, w = XM.game.wrist, L = CT.H.left, V = CT.V, Q = CT.Q, P = CT.P; window.WR = w; S('wrist', !!w, 'made', w.made, 'worn', !!w.worn); await CT.fr(5); S('worn', !!w.worn, 'watch', w.watch.visible);
    // a place for the hand in front of the eyes: right, up, forward (m); turned so the back of it faces the eyes by `t`
    window.POSE = async (r, u, f, back, frames = 20) => { const fw = P.fwd.clone().setY(0).normalize(), rt = new V(-fw.z, 0, fw.x), at = P.head.clone().addScaledVector(rt, r).add(new V(0, u, 0)).addScaledVector(fw, f); L.h.grip.updateWorldMatrix(true, false);
      // the arm (grip +y) goes this way, and the back of the hand (grip -x) that way
      const arm = back.arm.clone(), A = rt.clone().multiplyScalar(arm.x).add(new V(0, arm.y, 0)).addScaledVector(fw, arm.z).normalize(), B = rt.clone().multiplyScalar(back.out.x).add(new V(0, back.out.y, 0)).addScaledVector(fw, back.out.z); B.addScaledVector(A, -B.dot(A)).normalize(); const X = B.clone().negate(), Z = new V().crossVectors(X, A), gq = new Q().setFromRotationMatrix(new CT.T.Matrix4().makeBasis(X, A, Z)), rel = L.h.grip.getWorldQuaternion(new Q()).invert().multiply(L.h.quat); await L.go(at, frames, gq.multiply(rel)); };
    window.LOOKDOWN = (p) => { const e = new CT.T.Euler(p, 0, 0); xrd.quaternion.set(...new Q().setFromEuler(e).toArray()); };
    window.WATCHY = { arm: new V(-0.85, -0.3, -0.45), out: new V(0.0, 0.8, -0.6) }; window.NATURAL = { arm: new V(-0.15, -0.35, -0.95), out: new V(-1, 0.1, 0) }; window.DOWNHAND = { arm: new V(-0.2, 0.1, -1), out: new V(0, 1, 0) };
    const st = () => [w.open, +w.k.toFixed(2), w.card.visible]; window.ST = st;
    await CT.to(5.665, -0.6, [3, -0.6]); await POSE(-0.24, -0.45, 0.28, NATURAL); await CT.fr(20); S('by your side', st());
    w.show('t', { title: 'Mojito', line: 'Scoop ice into the glass', small: 'The scoop is in the ice well', step: 3, of: 7 }); await CT.fr(90); S('shown, not looked at', st(), 'news', w.news, 'buzz', L.n, 'said', XM.game.vr.note.m.visible); await CT.see({ name: '1side', fov: 92, W: 1000, H: 960 });
    LOOKDOWN(-0.5); await POSE(0.06, -0.24, 0.36, WATCHY); await CT.fr(60); S('turned and looked at', st(), 'news', w.news); await CT.see({ name: '2open', fov: 92, W: 1000, H: 960 }); await CT.see({ name: '2openzoom', fov: 42, W: 1000, H: 800 });
    const p = w.card.getWorldPosition(new V()), d = p.distanceTo(P.head); S('card', d.toFixed(3), 'm off, scale', w.card.scale.x.toFixed(2), 'big letters', (Math.atan(0.021 * 0.7 * w.card.scale.x / d) * 57.3).toFixed(2), 'deg, small', (Math.atan(0.0124 * 0.7 * w.card.scale.x / d) * 57.3).toFixed(2));
    w.show('t', { title: 'Mojito', line: 'Pour in the white rum', small: '', step: 4, of: 7 }); await CT.fr(20); await CT.see({ name: '3next', fov: 60, W: 900, H: 800 }); w.how('t', 0.6); await CT.fr(4); await CT.see({ name: '4bar', fov: 60, W: 900, H: 800 }); w.how('t', null);
    // doing something at the bar, palm down and thumb up, looking at it
    LOOKDOWN(-0.7); await POSE(-0.05, -0.5, 0.45, NATURAL); await CT.fr(60); S('working, thumb up', st()); await CT.see({ name: '5work', fov: 92, W: 1000, H: 960 }); await POSE(-0.05, -0.48, 0.5, DOWNHAND); await CT.fr(60); S('working, palm down', st());
    LOOKDOWN(-0.45); await POSE(-0.08, -0.24, 0.34, NATURAL); await CT.fr(60); S('brought up, thumb up', st()); await CT.see({ name: '6up', fov: 92, W: 1000, H: 960 });
    w.hide('t'); await POSE(0.06, -0.24, 0.36, WATCHY); await CT.fr(50); S('nothing to do: usual', st()); await CT.see({ name: '7usual', fov: 60, W: 900, H: 800 }); LOOKDOWN(0); await CT.fr(60); S('looked away', st());
    // close by the hand from the side
    const l = CT.l(L.h.pos); await CT.see({ name: '8watch', from: [l[0] + 0.12, l[1] + 0.26, l[2] + 0.06], at: l, fov: 50, W: 900, H: 800 }); });
  o.log('errors', errors()); };
