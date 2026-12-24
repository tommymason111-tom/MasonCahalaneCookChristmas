const M = process.env.MODE; await sim(1.5);
const P = await ev(() => ({ me: [+XM.player.head.x.toFixed(2), +XM.player.head.z.toFixed(2), +XM.player.rig.position.y.toFixed(2)], cast: XM.cast.map(c => [c.id, +c.rag.root.x.toFixed(2), +c.rag.root.z.toFixed(2), !!c.seated, c.state, (() => { const R = XM.room, x = c.rag.root.x, z = c.rag.root.z; for (const [k, q] of Object.entries(R.zones)) if (x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1) return k; return 'out'; })()]) }));
console.log('C27', M, JSON.stringify(P));
for (const v of [1, 2, 3]) { await ev(([v]) => { const p = XM.player; p.flatYaw += v === 1 ? 0 : 2.1; XM.sim(1 / 30); XM.look.render(XM.scene, XM.camera); }, [v]); await shot(`/c27_${M}_view${v}`); MAN.push({ check: 'c27', file: `c27_${M}_view${v}.png`, label: `${M} start view ${v}` }); }
const me = P.me; for (const [v, h] of [[1, 9], [2, 12], [3, 7]]) await snap('c27', `${M}_top${v}`, [me[0], h, me[1] + 0.5], [me[0], 0, me[1] - 0.5], { fov: 80, label: `${M} who stands where h${h}` });
saveMan('c27' + M);
