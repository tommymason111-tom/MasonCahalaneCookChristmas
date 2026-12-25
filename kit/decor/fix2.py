def sub(f, L):
    t=open(f).read()
    for a,b in L:
        assert t.count(a)>=1, (f, a[:90]); t=t.replace(a,b)
    open(f,'w').write(t)
sub('tools/decor/kit.py', [
("            for x in (-1, -.34, .34, 1): Q.append(","            for x in (-1, 1): Q.append("),
("            if i: T += [t for k in range(3) for o in [(i - 1) * 4 + k] for t in ((o, o + 1, o + 5), (o, o + 5, o + 4))]","            if i: o = (i - 1) * 2; T += [(o, o + 1, o + 3), (o, o + 3, o + 2)]"),
("s.lathe(body, 12, pic=f'wrap{i % 3}'","s.lathe(body, 9, pic=f'wrap{i % 3}'"),
("s.lathe(pr, 12, c, METAL, (.45, .1)","s.lathe(pr, 10, c, METAL, (.45, .1)"),
])
t=open('tools/decor/club.py').read()
a='''def bunches(x, y, z, ribbon=.10):'''; assert a in t; t=t.replace(a,'''def bunches(x, y, z, ribbon=.10, size=1.45):''')
i=t.index('def bunches('); j=t.index('\ndef lantern',i); b=t[i:j]; b=b.replace("with D.at(x, y - ribbon, z):","with D.at(x, y - ribbon, z, k=size):").replace("D.tube([(0, ribbon, 0), (0, -.01, 0)]","D.tube([(0, ribbon / size, 0), (0, -.01, 0)]"); t=t[:i]+b+t[j:]
for a,b in [
("(r * .6, y + .010), (.0004, y + .009)], 22, col, PLAIN, (.55, 0), two=True); rim and D.lathe([(r * .965, y + r * .119), (r * 1.0, y + r * .1165)], 22, rim","(r * .6, y + .010), (.0004, y + .009)], 18, col, PLAIN, (.55, 0), two=True); rim and D.lathe([(r * .965, y + r * .119), (r * 1.0, y + r * .1165)], 18, rim"),
("POINS = ((7.60, -5.35), (7.6, -8.78), (5.0, 2.62))","POINS = ((7.36, -4.95), (5.86, 2.50))"),
("bunches(13.25, 2.30, 1.8, .12); bunches(7.6, 2.20, 5.85, .05)","bunches(13.25, 2.32, 1.8, .07); bunches(7.6, 2.20, 5.85, .03, 1.2)"),
("(4.10, 1.33, -4.935), (4.065, 1.465, -4.92), (4.065, 1.475, -4.75), (4.065, 1.465, -4.57), (4.10, 1.33, -4.555)","(4.10, 1.33, -4.935), (4.068, 1.440, -4.92), (4.066, 1.448, -4.75), (4.068, 1.440, -4.57), (4.10, 1.33, -4.555)"),
("X, .11 + .28, c + sg * hw / 2), (0, 0, sg), (0, 1, 0), hw / 2, .28, .0, (.92, .95, .98, .95), 2)","X, .075 + .17, c + sg * hw * .56), (0, 0, sg), (0, 1, 0), hw * .44, .17, .0, (.92, .95, .98, .88), 2)"),
("[('tree', lambda b: b['part'] == 'tree'), ('left', lambda b: b['part'] != 'tree' and b['p'][:, 2].mean() < 1.0), ('right', lambda b: b['part'] != 'tree' and b['p'][:, 2].mean() >= 1.0)]","[('tree', lambda b: b['part'] == 'tree')] + [(n, lambda b, a=a, c=c: b['part'] != 'tree' and a <= b['p'][:, 2].mean() < c) for n, a, c in (('by the buffet', -99, -4.75), ('the middle', -4.75, 3.75), ('by the darts', 3.75, 99))]"),
]:
    assert t.count(a)==1,(t.count(a),a[:80]); t=t.replace(a,b)
a="TINS = ["; t=t.replace(a,"TINS = [(swag((3.348, 2.085, -1.68 - i * .515), (3.348, 2.085, -2.195 - i * .515), .055, 8), .055, GOLD) for i in range(4)] + [(np.array([(3.350, 2.085, z), (3.352, 1.98, z + s * .03), (3.352, 1.84, z + s * .035)]), .055, GOLD) for z, s in ((-1.68, 1), (-3.74, -1))] + [",1)
open('tools/decor/club.py','w').write(t)
sub('js/xmas/decor_look.js', [("d = pow( u.x, 0.85 ) + pow( u.y, 0.85 ); a = smoothstep( 1.02, 0.40, d + ( n - 0.5 ) * 0.30 );","d = pow( u.x, 0.78 ) + pow( u.y, 0.78 ); a = smoothstep( 1.02, 0.30, d + ( n - 0.5 ) * 0.34 );")])
