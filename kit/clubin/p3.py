def R(a,b,n=1):
    global s
    if s.count(a)<1: print('MISSED', a[:110]); return
    s=s.replace(a,b,n) if n else s.replace(a,b)
f='clubin_pack.py'; s=open(f).read()
R("np.sqrt(np.clip(M['C'][ids, :3], 0, 1)) * 255","np.sqrt(np.clip(M['C'][ids, :3], 0, 2) / 2) * 255"); open(f,'w').write(s)
f='../../js/levels/clubin.js'; s=open(f).read()
R("vTint = vec4( tint.rgb * tint.rgb, tint.a );","vTint = vec4( tint.rgb * tint.rgb * 2.0, tint.a );"); R("vec3( 0.95, 0.6, 0.3 ), vec3( 3.4, 3.1, 2.6 ), smoothstep( 0.45, 1.0, nv )","vec3( 0.72, 0.43, 0.19 ), vec3( 4.0, 3.6, 2.9 ), smoothstep( 0.62, 1.0, nv )"); open(f,'w').write(s)
f='clubin_parts.py'; s=open(f).read()
R("(50, 146, 206), (178","(58, 162, 220), (178"); R("(192, 108, 54)","(255, 146, 76)"); R("(88, 50, 24), (42, 62, 114)","(92, 52, 24), (46, 68, 122)")
R("oak = (246, 184, 134);","oak = (314, 254, 204);"); R("h.wear('wood', (214, 142, 96), .4, m=.5); h.box(1.17","h.wear('wood', (290, 196, 134), .4, m=.5); h.box(1.17")
R("(74, 50, 38), .4, m=1.0)","(62, 40, 28), .42, m=1.0)")
R("edge=(226, 150, 96), gloss=.96","edge=(196, 122, 82), gloss=.96")
# tables: a darker frame, its inside lip let down on to the top
R("h.wear('wood', (118, 82, 54), .6, m=.6)","h.wear('wood', (86, 56, 36), .62, m=.6)"); R("(-s + e, y - .004, s - e)","(-s + e, y - .0006, s - e)"); R("(0, .012), (0, e), (-.004, e + .0025)]","(0, .012), (0, e), (-.0016, e + .005)]")
# the machine on the bar by the first pier
i=s.index("def fridge(h):"); j=s.index("def furniture(h):")
s=s[:i]+'''def fridge(h):
    """the tall machine stood on the end of the front bar against the first pier, at the photo's left edge: a pale front, a black side with vents"""
    h.group = 'bits'
    with h.at(1.1, BT, -3.6, ry=-.6435):
        h.wear('plaster', (30, 31, 34), .35); h.box(-.46, 0, -.2, 0, .845, -.02, .006); h.wear('plaster', (232, 234, 238), .5); h.box(-.46, .01, -.03, -.004, .875, .0, .012); h.wear('plaster', (12, 12, 14), .8); h.quad((-.4, .3, .0012), (-.06, .3, .0012), (-.06, .74, .0012), (-.4, .74, .0012)); h.wear('plaster', (70, 72, 76), .3)
        if not h.far:
            for i in range(9): h.box(.0003, .075 + i * .011, -.17, .0011, .08 + i * .011, -.05)
    h.solid(.93, -3.86, .5, .34, 2.0, y0=1.0)
'''+s[j:]
# SPECIALS: narrower, further along
R("with h.at(1.385, BT + .038, -3.705, ry=-.04): chalk(h, 'specials', .225, .222","with h.at(1.43, BT + .038, -3.705, ry=-.04): chalk(h, 'specials', .15, .215")
# the lamps: darker brass, a shorter rounder bulb
R("h.wear('plaster', (150, 122, 78), .72, METAL); h.lathe([(.001, -.022)","h.wear('plaster', (118, 94, 54), .66, METAL); h.lathe([(.001, -.022)"); R("h.wear('plaster', (164, 140, 100), .5, METAL)","h.wear('plaster', (74, 60, 38), .4, METAL)"); R("h.wear('plaster', (160, 128, 78), .72, METAL)","h.wear('plaster', (124, 98, 56), .66, METAL)")
R("[(.001, -.396), (.013, -.393), (.031, -.378), (.045, -.348), (.0525, -.308), (.055, -.268), (.053, -.232)]","[(.001, -.352), (.014, -.349), (.033, -.336), (.047, -.313), (.0545, -.285), (.056, -.258), (.054, -.232)]")
# wine racks: bigger holes, closer together
R("r = .043; cs = [(u0 + rw / 2 - .115 + i * .115 + (j % 2) * .0575, 1.5 + j * .097) for j in range(5) for i in range(3 - j % 2)]","r = .049; cs = [(u0 + rw / 2 - .112 + i * .112 + (j % 2) * .056, 1.475 + j * .099) for j in range(5) for i in range(3 - j % 2)]")
R("clear=(204, 212, 212), green=(34, 104, 54), dark=(24, 26, 24), brown=(82, 42, 18), red=(168, 24, 30), blue=(46, 86, 150), amber=(206, 122, 34), lime=(150, 190, 60), pink=(224, 116, 140)","clear=(140, 152, 156), green=(28, 104, 46), dark=(20, 22, 22), brown=(66, 32, 14), red=(122, 18, 26), blue=(28, 40, 74), amber=(196, 104, 26), lime=(112, 128, 36), pink=(196, 96, 112)")
R("['lime', 'clear', 'red', 'dark', 'green']","['lime', 'blue', 'red', 'dark', 'green']")
# televisions: one hung, one on the front of the shelving; no poles in the way
R("((3.5, 7.3, .3, .82, .36, 2.05), (5.07, 6.72, .5, .70, .37, 1.99))","((3.52, 7.3, .3, .86, .40, 2.06), (5.96, 7.86, .62, .72, .42, 2.13))"); R("h.wear('plaster', (30, 30, 32), .3); h.tube([(0, 0, -.05), (0, .12, -.1), (0, LOW - y + .05, -.1)], .02, 8)","h.wear('plaster', (52, 46, 42), .1); h.tube([(0, 0, -.05), (0, .05, -.16), (0, LOW - y + .05, -.2)], .012, 6)")
R("h.wear('plaster', (226, 224, 218), .2); h.box(5.1, LOW - .05, -8.05, 6.0, LOW + .02, -7.15, .02); h.wear('plaster', (150, 146, 140), .1)","h.wear('plaster', (150, 140, 130), .2); h.box(5.0, LOW - .05, -7.75, 5.75, LOW + .02, -6.9, .02); h.wear('plaster', (92, 86, 80), .1)")
R("h.box(5.22, LOW - .055, -7.93, 5.88, LOW - .045, -7.27); h.wear('plaster', (206, 202, 194), .1); h.box(5.27, LOW - .062, -7.88, 5.83, LOW - .05, -7.32)","h.box(5.09, LOW - .055, -7.66, 5.66, LOW - .045, -6.99); h.wear('plaster', (164, 156, 146), .1); h.box(5.14, LOW - .062, -7.61, 5.61, LOW - .05, -7.04)")
# the old ceiling over the way behind the front bar: rough cream timbers with the dark above them; the brown slats start past it
R("w = 4.8\n","w = 6.36\n")
i=s.index("    h.wear('plaster', (232, 224, 210), .05, m=1.4); h.box(U3, LOW - .02, -4.50"); j=s.index("    h.wear('plaster', WHITE, .05, m=2)      # (a white boxed beam")
s=s[:i]+'''    h.wear('plaster', (232, 222, 206), .05, m=1.4); h.box(1.2, LOW - .05, -6.16, UN, LOW + .1, -6.27, .012, 'x'); h.box(1.2, LOW + .0, -5.12, UN, LOW + .1, -5.24, .012, 'x')
    for i, u in enumerate(np.arange(1.45, UN, .74 if h.far else .37)):
        k = .02 * math.sin(i * 2.7); h.box(u, LOW + .005 + k, -4.24, u + .085, LOW + .1, -6.2, .006 if not h.far else 0, 'z')
        if i % 3 == 1 and not h.far: h.bar((u + .2, LOW + .08, -5.3), (u + .34, LOW - .03, -6.12), .06, .05, (0, 1, 0))
'''+s[j:]
R("    for i, u in enumerate((3.1, 3.2, 3.3)):\n        with h.at(u, BT, -5.8): glass(h)\n","")
R("h.box(4.75, BT, -5.6, 5.2, BT + .006, -5.8, .002); h.box(3.4, BT, -5.6, 3.85, BT + .006, -5.8, .002)","h.box(4.35, BT, -5.62, 4.62, BT + .006, -5.78, .002)")
R("h.wear('wood', (206, 140, 84), .3); h.box(-.44, 0, 0, -.36, 2.06","h.wear('plaster', (236, 230, 220), .3); h.box(-.44, 0, 0, -.36, 2.06")
R("(.65, 1.37, E)","(.67, 1.35, E)")
open(f,'w').write(s)
f='clubin.py'; s=open(f).read()
R("9 * l, (1, .97, .93)","12.5 * l, (1, .97, .93)")
R("+ slats(1.62, 9.2","+ [sq(.4, .3, 1.5, .642)] + slats(1.62, 9.2")
R("    kin[0] = 'lamps'; warm","""    o = light('SPOT', pf(1.62, 1.35, -.05), 260, (1, .9, .72), spot_size=math.radians(30), spot_blend=.35, shadow_soft_size=.04); aim(o, (-(1.02 + .05), 1.53 - 1.62, .5 - 1.35))      # (a patch of it past the table's edge, on the nearest cushion)
    kin[0] = 'lamps'; warm""")
R("o = light('AREA', pf(5.5, 2.24, 8.14), 9, (.9, .97, 1), shape='RECTANGLE', size=3.4, size_y=.1); aim(o, (0, 0, 1)); o.rotation_euler[2] += math.pi / 2","for u in (4.55, 5.35, 6.2, 7.1): o = light('AREA', pf(u, 2.24, 8.12), 1.1, (.94, .98, 1), shape='RECTANGLE', size=.3, size_y=.1); aim(o, (0, 0, 1)); o.rotation_euler[2] += math.pi / 2")
R("aim(light('AREA', pf(.4, 1.2, 6.6), 40, (1, .95, .88), shape='RECTANGLE', size=3.2, size_y=2.4), (0, 0, 1))","aim(light('AREA', pf(.4, 1.2, 6.6), 75, (1, .95, .88), shape='RECTANGLE', size=3.2, size_y=2.4), (0, 0, 1)); aim(light('AREA', pf(1.7, 1.7, 6.9), 42, (1, .95, .88), shape='RECTANGLE', size=2.2, size_y=.9), (-1, 0, 0))")
R("[o for o in s.objects if o.type == 'LIGHT']:\n        col","[o for o in s.objects if o.type == 'LIGHT']:\n        col") 
open(f,'w').write(s)
