def ed(p,L):
    t=open(p).read()
    for a,b in L: assert t.count(a)==1,(a[:90],t.count(a)); t=t.replace(a,b)
    open(p,'w').write(t)
ed('tools/cards/bits.py',[("view(-0.14, 0.14, -0.0700, 0.04867)","view(-0.14, 0.14, -0.0690, 0.06116)")])
ed('tools/cards/sheet.py',[("W, H = 512, 592","W, H, F = 512, 640, 238"),("(512 x 592: the fir, 217 down, the holly and berries that lie on it, 217 down, then","(512 x 640: the fir, 238 down, the holly and berries that lie on it, 238 down, then"),
 ("small('sprig', 512, 217), small('front', 512, 217)","small('sprig', 512, F), small('front', 512, F)"),("put(front, 0, 217); put(holly, 0, 434)","put(front, 0, F); put(holly, 0, 2 * F)"),("e = np.zeros((68, 160, 4)","e = np.zeros((70, 160, 4)"),(".resize((160, 68), Image.BOX)",".resize((160, 70), Image.BOX)"),("put(e, 188, 434)","put(e, 188, 2 * F)"),("put(w, 352, 450)","put(w, 352, 500)"),("((0, 217), (217, 434), (434, 592))","((0, F), (F, 2 * F), (2 * F, H))"),("158 x 158","") if False else ("160 x 68 and","160 x 70 and")])
ed('js/xmas/vrcards.js',[
 ("g.drawImage(BITS.img, 188, 434, 160, 68, -22, -24, 45, 36); g.globalAlpha = 1; g.drawImage(BITS.img, 0, 434, 184, 158,","g.drawImage(BITS.img, 188, 476, 160, 70, -16, -21, 33, 29); g.globalAlpha = 1; g.drawImage(BITS.img, 0, 476, 184, 158,"),
 ("g.lineCap = 'round'; for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0);","g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.moveTo(0, 0);"),
 ("g.lineTo(r * 0.24, -r * (q + 0.22)); } g.stroke(); } g.restore(); }","g.lineTo(r * 0.24, -r * (q + 0.22)); } } g.stroke(); g.restore(); }"),
 ("g.beginPath(); g.moveTo(1, 12); g.bezierCurveTo(1, 5, 5, 1, 12, 1); g.moveTo(3, 14.5); g.bezierCurveTo(9.5, 13, 13, 9.5, 14.5, 3); g.moveTo(5.5, 5.5); g.lineTo(9.6, 9.6); g.stroke(); g.beginPath(); for (const [q, z] of [[4, 4], [14.8, 1.4], [1.4, 14.8]]) { g.moveTo(q + 1.2, z); g.arc(q, z, 1.2, 0, 7); } g.fill();","g.beginPath(); g.moveTo(-1.5, 15); g.quadraticCurveTo(13, 13, 15, -1.5); g.stroke(); g.beginPath(); for (const [q, z, d] of [[4.6, 4.6, 1.7], [9.4, 2.4, 0.9], [2.4, 9.4, 0.9]]) { g.moveTo(q + d, z); g.arc(q, z, d, 0, 7); } g.fill();"),
 ("red[2] * k], 2.6, 2.6)","red[2] * k], 1.9, 2.6)"),("e * vG.x * (c * 1.7 + 0.03)","e * vG.x * (c * 1.6 + 0.025)"),
 ("(454 + (q[1] + 0.034) * 1750) / 592","(504 + (q[1] + 0.034) * 1750) / 640"),("1 - (b + (1 - j) * d) / 592","1 - (b + (1 - j) * d) / 640"),("h = w * 217 / 512, k = 632 / 512","h = w * 238 / 512, k = 632 / 512"),
 ("h * 337 / 217, 0.0135, 0, [188, 434, 160, 68]); sheet(0, 0, w, h, 0.024, 0.009, [0, 0, 512, 217]); sheet(0, 0, w, h, 0.036, 0.006, [0, 217, 512, 217])","h * 358 / 238, 0.0150, 0, [188, 476, 160, 70]); sheet(0, 0, w, h, 0.024, 0.009, [0, 0, 512, 238]); sheet(0, 0, w, h, 0.036, 0.006, [0, 238, 512, 238])"),
])
ed('js/xmas/vrmenu.js',[
 ("V.holly(g, H * 0.30, H * 0.64, H / 62, -0.5); V.holly(g, W - H * 0.30, H * 0.64, H / 62, 0.5); g.fillStyle = V.RED; V.gilded","V.holly(g, H * 0.32, H * 0.66, H / 70, -0.5); V.holly(g, W - H * 0.32, H * 0.66, H / 70, 0.5); g.fillStyle = V.RED; V.gilded"),
 ("for (const [o, w, h] of list) { flat.push([at(o, -w * 0.46, 0, 0), at(o, w * 0.46, 0, 0)]); for (const k of [-0.5, -0.36, 0.36, 0.5]) P.push(","for (const [j, [o, w, h]] of list.entries()) { const past = 0.5 + 0.03 / w; flat.push([at(o, -w * 0.46, 0, 0), at(o, w * 0.46, 0, 0)]); for (const k of [...(j ? [] : [-past]), -0.5, -0.36, 0.36, 0.5, ...(j < list.length - 1 ? [] : [past])]) P.push("),
])
