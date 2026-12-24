S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/'
s=open(S+'thg/tr_feet.js').read()
i=s.index("  const run = "); j=s.index("  log('on foot '"); k=s.index("  // stood in the road"); e=s.index("  await pg.close(); };")
body=s[k:e].replace("T.step(","await step(")
a0="H.van.clear(); H.van.wait = 99; putMe(q.x, q.z); await XM.room.park.near(q.x, q.z, 80); await step(0.3, () => { C.sendT = 999; }); const c = SC.at(who"
assert a0 in body
body=body.replace(a0,a0.replace("H.van.wait = 99;","H.van.wait = 99; H.van.hideT = 0;"))
a=body.index("  // one of their cars knocks a parked one at you"); b=body.index("  // at the ramp")
body=body[:a]+"""  // one of theirs knocks the car you got out of at you, and then the van does
  await run('parked', async () => { const X = XM, d = X.dream, H = d.heavy, C = d.cops, D = X.driving, q = SC.road(3), out = [], own = D.cars.find(c => c.stolen) || D.cars[0], s = Math.sin(q.ry), k = Math.cos(q.ry); for (const who of ['car', 'van']) { noCops(); H.van.clear(); H.van.wait = 99; H.van.hideT = 0; putMe(q.x + s * 3.6, q.z + k * 3.6); await X.room.park.near(q.x, q.z, 60); await step(0.3, () => { C.sendT = 999; }); own.x = q.x; own.z = q.z; own.ry = q.ry; own.v = 0; own.kx = own.kz = own.kw = 0; own.set(); const c = SC.at(who === 'van' ? H.van.v : C.cars[0], q.x - s * 2.3, q.z - k * 2.3, q.ry, 3, 12), cm = C.command; C.command = (c, dt) => { c.want = 12; c.move(dt); }; FT.begin(); await step(1, () => { C.sendT = 999; d.spotted(); }); C.command = (c, dt) => { c.want = 0; c.move(dt); }; await step(2, () => { C.sendT = 999; d.spotted(); }); C.command = cm; const h = X.player.head, S = Math.sin(own.ry), K2 = Math.cos(own.ry), dx = h.x - own.x, dz = h.z - own.z; out.push({ by: who, ...FT.end(), itWent: +Math.hypot(own.x - q.x, own.z - q.z).toFixed(2), offIt: [+(Math.abs(dx * K2 - dz * S) - own.C.W / 2).toFixed(2), +(Math.abs(dx * S + dz * K2) - own.C.L / 2).toFixed(2)] }); } return out; });
"""+body[b:]
assert "P.flatMove.z = -1; }); P.flatMove.z = 0;" in body
body=body.replace("P.flatMove.z = -1; }); P.flatMove.z = 0;","walk(-1); }); walk(0);")
open(S+'thg/tr_feet_sc.js','w').write("// (shared) the scenes: run(name, f, arg). step(s, f): so many seconds; walk(v): the stick\nmodule.exports = async (run) => {\n"+body+"};\n")
s=s[:k]+"  await require('./tr_feet_sc.js')(run);\n"+s[e:]
a="window.step = async (s, f) => { T.step(s, f); };"; assert a in s
s=s.replace(a,a+" window.walk = (v) => { XM.player.flatMove.z = v; };")
open(S+'thg/tr_feet.js','w').write(s)
s=open(S+'thg/t_dc_vr.js').read(); a=s.index("  await pg.evaluate(async ([shots]) =>"); b=s.index("  const TESTS = {")
kit=s[a:b]
open(S+'thg/tr_vr_kit.js','w').write("""// (from t_dc_vr.js) the pretend headset, a picture at a time: FR(n) steps n pictures of a 72nd; HN hands; STICK; TO; BYCAR; SHOT
const O = require('../whl/open.js');
module.exports.open = async (o, shots) => { const { log } = o, pics = [], pg = await O.open(o, 'sandybay'); pg.on('console', m => /steal|dream|guns|cops|wreck|heat|Error/.test(m.text()) && log('CON', m.text().slice(0, 400))); if (shots) await pg.exposeFunction('__shot', async (n, d) => { pics.push([n, d]); });
"""+kit+"""  await pg.evaluate(() => { window.w = (ms) => new Promise(r => setTimeout(r, ms)); window.step = async (s, f) => { const n = Math.max(1, Math.round(s * 72)); for (let i = 0; i < n; i++) { f && f(1 / 72); await FR(1); } }; window.walk = (v) => STICK('left', 0, v); });
  pg.pics = pics; return pg; };
module.exports.sheet = async ({ fresh, log }, L, out, cols = 2, w = 640) => { if (!L.length) return; const p2 = await fresh(); await p2.setViewportSize({ width: cols * (w + 6), height: 400 }); await p2.setContent(`<body style="margin:0;background:#fff;font:13px Arial"><div style="display:flex;flex-wrap:wrap;width:${cols * (w + 6)}px">` + L.map(([n, d]) => `<div style="margin:3px"><img src="${d}" style="display:block;width:${w}px"><b>${n}</b></div>`).join('') + '</div></body>'); await p2.waitForTimeout(300); await p2.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 86 }); await p2.close(); log('saved', out); };
""")
open(S+'thg/tr_feetvr.js','w').write("""// tr_feetvr.js: tr_feet's scenes in the pretend headset. args: which
const K = require('./tr_vr_kit.js'); module.exports = async (o) => { const { log, args } = o, pg = await K.open(o), only = args[0];
  log(await pg.evaluate(async () => { const X = XM, d = X.dream, D = X.driving; const c = await REALCAR(); D.getIn(c); for (let i = 0; i < 300 && !D.now; i++) await FR(2); d.stolen(c); await d.loading; d.start(); d.hurt = () => {}; const H = d.heavy; for (let i = 0; i < 900 && !(H.van && H.heli && H.block); i++) { d.heat = 15; d.spotted(); await FR(2); await w(15); } return 'started ' + [!!H.van, !!H.heli, !!H.block, X.renderer.xr.isPresenting]; }));
  await pg.evaluate(require('./tr_feet_lib.js')); log('on foot ' + await pg.evaluate(async () => { const r = await onFoot(step, w); REST('left'); REST('right'); return r; }));
  const run = async (name, f, a) => { if (only && !only.split(',').includes(name.split(' ')[0]) && !only.split(',').includes(name.replace(/ /g, '_'))) return; log(name + ' ' + JSON.stringify(await pg.evaluate(f, a))); };
  await require('./tr_feet_sc.js')(run);
  // leaning over with your own head: you go where you lean, and no further
  await run('lean', async () => { const d = XM.dream, C = d.cops, q = SC.road(3), P = XM.player; noCops(); d.heavy.van.clear(); d.heavy.van.wait = 99; putMe(q.x, q.z); await step(0.3, () => { C.sendT = 999; }); const f = P.fwd, l = Math.hypot(f.x, f.z), c = C.cars[0]; c.put(q.x + f.x / l * 1.6, q.z + f.z / l * 1.6, Math.atan2(f.x, f.z) + 1.57, 0); const cm = C.command; C.command = (c, dt) => { c.want = 0; c.move(dt); }; FT.begin(); const z0 = xrd.position.z; let i = 0; await step(1, () => { C.sendT = 999; d.spotted(); xrd.position.z = z0 - 0.6 * Math.min(1, ++i / 50); }); const a = FT.end(); FT.begin(); await step(2, () => { C.sendT = 999; d.spotted(); }); const b = FT.end(); xrd.position.z = z0; await step(0.2); C.command = cm; return { leaning: a, still: b }; });
  await pg.close(); };
""")
