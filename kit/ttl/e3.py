t=open('title.py').read()
def cut(a,b):
    global t; i=t.index(a); j=t.index(b,i); s=t[i:j]; t=t[:i]+t[j:]; return s
geo=cut("def geo(n, k)","def up(n"); snow=cut("@mat('snow')","@mat('siding')"); f=cut("_n = {}\ndef fbm","bx = lambda"); ice=cut("@mat('ice')","@mat('door')")
open('snow.py','w').write("# snow, for anything out of doors: what it's made of, soft lumps, and snow lying on a flat top\nfrom hall import *\n"+geo+snow+ice+f+"bx = lambda x0, x1, y0, y1, z0, z1, m, bev=0.004, nm='bit': box(nm, x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, z0, m, 0, bev, 2)\n")
a=t.index("bx = lambda x0"); b=t.index("\n",a)+1; t=t[:a]+t[b:]
t=t.replace("import hall; from hall import *","import hall; from hall import *; import snow; from snow import *; from snow import _n",1)
open('title.py','w').write(t)
