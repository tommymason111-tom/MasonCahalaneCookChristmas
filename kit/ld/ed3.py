import subprocess
R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/shade/'
def ed(f,L):
    s=open(R+f).read()
    for o,n in L:
        assert s.count(o)==1,(f,s.count(o),o[:100]); s=s.replace(o,n)
    open(R+f,'w').write(s)
# A: the party button, a piece at a time
ed('js/xmas/extras/party.js',[
("    this.button(); await this.E.ready(this.btn); if (this.gone) return;","    for (const _ of this.button()) { await picture(); if (this.gone) return; } await this.E.ready(this.btn); if (this.gone) return;"),
("  button() {\n","  // (a piece to a picture: all of it at once was one late picture just after you'd come in)\n  *button() {\n"),
("plate.translate(0, 0, 0.004);\n","plate.translate(0, 0, 0.004); yield;\n"),
(" tint(round([[0.072, 0.0165], [0.0001, 0.0165]], 32), 0x1a0508));\n"," tint(round([[0.072, 0.0165], [0.0001, 0.0165]], 32), 0x1a0508)); yield;\n"),
("specular: 0x8a7a5a })));\n","specular: 0x8a7a5a }))); yield;\n"),
("0.5 + p.getY(i) / 0.142); }\n","0.5 + p.getY(i) / 0.142); } yield;\n"),
("t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;\n    this.domeM","t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; yield;\n    this.domeM"),
])
# D: the thinned scooters
ed('js/xmas/round/fleet.js',[("if (i % 1500 === 1499) yield;","if (i % 300 === 299) yield;"),("if (i % 6000 === 5997) yield;","if (i % 1200 === 1197) yield;")])
