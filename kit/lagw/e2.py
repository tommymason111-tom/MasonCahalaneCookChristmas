import sys; sys.path.insert(0,sys.argv[1]); from ed import ed
ed('js/xmas/bar_menu.js',[("buttons: bs.slice(0, 6),","buttons: bs.slice(0, 1),"),("for (const b of bs.slice(6)) {","for (const b of bs.slice(1)) {")])
ed('js/xmas/bar_pint.js',[("for (let i = 1; i < n; i++) L.push(P(slab(wd - 0.018, 0.0022, 0.0045, 0.0008, 1), K, 1.75, [x, y - 0.0004, z0 - w * i / n]));","for (let i = 1; i < n; i++) { L.push(P(slab(wd - 0.018, 0.0022, 0.0045, 0.0008, 1), K, 1.75, [x, y - 0.0004, z0 - w * i / n])); if (i % 4 === 0) await step(); }"),
 ("    const G = join(L), m = this.still = new THREE.Mesh(G, mats().solid); m.name = 'pint glasses\\' mats';","    await step(); const G = join(L), m = this.still = new THREE.Mesh(G, mats().solid); m.name = 'pint glasses\\' mats';")])
ed('js/xmas/bar_more.js',[
 ("for (let i = 1; i < 14; i++) L.push(P(slab(0.115, 0.002, 0.005, 0.0008, 1), K, 0.4, [f + 0.058, TOP + 0.0125, tw.z - 0.175 + i * 0.025]));","await step(); for (let i = 1; i < 14; i++) { L.push(P(slab(0.115, 0.002, 0.005, 0.0008, 1), K, 0.4, [f + 0.058, TOP + 0.0125, tw.z - 0.175 + i * 0.025])); if (i % 5 === 0) await step(); }"),
 ("this.soda = SODA.map((n, i) => { const z =","this.soda = []; for (const [i, n] of SODA.entries()) { await step(); const z ="),
 ("; return this.out(DRINKS[n], v3(f + 0.052, TOP + 0.19, z), { type: 'soda', dy: -0.012, S: { tray: TOP + 0.0135 }, drain: TOP + 0.013, r: 0.155 }); });","; this.soda.push(this.out(DRINKS[n], v3(f + 0.052, TOP + 0.19, z), { type: 'soda', dy: -0.012, S: { tray: TOP + 0.0135 }, drain: TOP + 0.013, r: 0.155 })); }"),
 ("this.bell(step); await step(); this.till(); await step();","await this.bell(step); await step(); await this.till(step); await step();"),
 ("\n  bell(step) {","\n  async bell(step) {"),
 ("br, 1.7, [0, -0.002, 0], [0, H, 0])]), 'the bell'));\n","br, 1.7, [0, -0.002, 0], [0, H, 0])]), 'the bell')); await step();\n"),
 ("\n  till() {\n","\n  async till(step) {\n"),
 ("    for (const x of [-0.07, 0, 0.07]) L.push(P(slab(0.004, 0.03, 0.2, 0.001, 1), K, 0.3, [x, 0.033, 0.04])); [0xa9c4b0, 0xd9b48c, 0xb9a6d0, 0xe0a8a0].forEach((c, i) => { for (let j = 0;","    await step(); for (const x of [-0.07, 0, 0.07]) L.push(P(slab(0.004, 0.03, 0.2, 0.001, 1), K, 0.3, [x, 0.033, 0.04])); for (const [i, c] of [0xa9c4b0, 0xd9b48c, 0xb9a6d0, 0xe0a8a0].entries()) { await step(); for (let j = 0;"),
 ("[0, (j - 1) * 0.03, 0])); }); let s = 7;","[0, (j - 1) * 0.03, 0])); } let s = 7;"),
 ("for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) L.push(P(cyl(0.0085","for (let i = 0; i < 4; i++) { await step(); for (let j = 0; j < 9; j++) L.push(P(cyl(0.0085"),
 ("[(rn() - 0.5) * 0.2, 0, (rn() - 0.5) * 0.2]));\n","[(rn() - 0.5) * 0.2, 0, (rn() - 0.5) * 0.2])); } await step();\n"),
])
