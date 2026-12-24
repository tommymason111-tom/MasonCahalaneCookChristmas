# look.py out.png az,el[,cx,cy,cz,size] ... : the whole scooter from a few sides (rough)
import sys, os; sys.argv0=sys.argv[:]
S=os.environ['SCR']; sys.path.insert(0, S+'/t/xpark/tools/things')
out=sys.argv[1]; views=[tuple(float(x) for x in a.split(',')) for a in sys.argv[2:]]; sys.argv=sys.argv[:1]
import base, importlib; MOD=os.environ.get("MOD","scooter"); scooter=importlib.import_module(MOD); from base import *
from scooter import *
import time; t=time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(1); np.random.seed(1)
which=os.environ.get('PART','look'); getattr(scooter, which)(); lows={q.name for q in LOW.values() if not isinstance(q,str)}
s=base._scene(); bpy.context.view_layer.update(); lowmode=os.environ.get('LOWS'); 
for o in s.collection.objects:
    if o.type!='MESH': continue
    base._apply(o); base._outward(o) if o.name not in lows else None
    l=LOW.get(o.name)
    if lowmode: o.hide_render = not (o.name in lows or l=='same')
    else: o.hide_render = o.name in lows
print('built', round(time.time()-t), sum(base._tris(o.data) for o in s.collection.objects if o.type=='MESH' and not o.hide_render), 'tris', flush=True)
W=int(os.environ.get('PX','460')); s.render.resolution_x=s.render.resolution_y=W; s.cycles.samples=int(os.environ.get('SMP','8')); s.render.image_settings.file_format='PNG'; s.cycles.max_bounces=4; s.render.threads=int(os.environ.get('THREADS','2'))
s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'
b=s.world.node_tree.nodes['Background']; b.inputs[1].default_value=0.7; b.inputs[0].default_value=(0.80,0.88,1,1)
def light(e,sz,at): l=bpy.data.lights.new('k','AREA'); l.energy=e; l.size=sz; o=bpy.data.objects.new('k',l); s.collection.objects.link(o); o.location=Vector(at); o.rotation_euler=(Vector((0,0,0.5))-Vector(at)).to_track_quat('-Z','Y').to_euler()
light(60,1.5,(-2,-2.4,3)); light(25,2,(2.5,1.5,2.2))
fl=mesh('floor',[(-9,-9,-.0004),(9,-9,-.0004),(9,9,-.0004),(-9,9,-.0004)],[(0,1,2,3)],mat('fl','#9a9a98',0.05),None)
cam=bpy.data.cameras.new('c'); cam.lens=70; co=bpy.data.objects.new('c',cam); s.collection.objects.link(co); s.camera=co
from PIL import Image; P=[]
for i,v in enumerate(views):
    az,el=v[:2]; c=Vector(v[2:5] if len(v)>4 else (0,0,0.55 if which=='look' else 0.3)); r=v[5] if len(v)>5 else 0.92; a=math.radians(az-90); e=math.radians(el); d=Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e))); co.location=c+d*r/math.tan(math.atan(18/70)); co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); f=out+f'.{i}.png'; s.render.filepath=f; bpy.ops.render.render(write_still=True); P.append(Image.open(f).convert('RGB')); os.unlink(f)
n=min(3,len(P)); im=Image.new('RGB',(W*n,W*((len(P)+n-1)//n)))
for i,p in enumerate(P): im.paste(p,((i%n)*W,(i//n)*W))
im.save(out); print('done', round(time.time()-t), flush=True)
