t=open('club.py').read()
def sub(a,b):
    global t; assert t.count(a)==1,(t.count(a),a[:70]); t=t.replace(a,b)
# (the park's crib is the shelf's nativity, stood on straw and four times the size)
sub("def nativity(x, z, y):","def nativity(x, z, y, shelf=True):")
sub("        D.box(.98, .032, .27, pic='t_wood', gloss=.3, y=-.032, b=.004); [D.box for _ in ()]\n        for sx in (-1, 1): D.tube([(sx * .36, -.032, .22 - .27 / 2)","        shelf and D.box(.98, .032, .27, pic='t_wood', gloss=.3, y=-.032, b=.004)\n        for sx in (-1, 1) if shelf else (): D.tube([(sx * .36, -.032, .22 - .27 / 2)")
sub("        D.rope([(-.49, -.012, .137), (0, -.018, .142)","        if not shelf: return\n        D.rope([(-.49, -.012, .137), (0, -.018, .142)")
open('club.py','w').write(t)
