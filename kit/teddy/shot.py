# shot.py model.glb out.png views... : flat ortho pictures with a grid, light. view = name:dx,dy,dz:tx,ty,tz:size   (blender axes: glTF x,y,z -> x,-z,y)
import bpy, sys, math, mathutils
a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]; src,out=a[0],a[1]; V=a[2:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=8; S.render.threads_mode='FIXED'; S.render.threads=2; S.render.resolution_x=S.render.resolution_y=int(__import__('os').environ.get('RES','700'))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(0.55,0.6,0.7,1)
l=bpy.data.lights.new('s','SUN'); l.energy=2.5; lo=bpy.data.objects.new('s',l); lo.rotation_euler=(0.6,0.3,0.5); S.collection.objects.link(lo)
c=bpy.data.cameras.new('c'); c.type='ORTHO'; co=bpy.data.objects.new('c',c); S.collection.objects.link(co); S.camera=co; S.view_settings.view_transform='Standard'
for v in V:
    n,d,t,s=v.split(':'); d=mathutils.Vector([float(x) for x in d.split(',')]).normalized(); t=mathutils.Vector([float(x) for x in t.split(',')]); co.location=t+d*3; co.rotation_euler=d.to_track_quat('Z','Y').to_euler(); c.ortho_scale=float(s); S.render.filepath=f'{out}/{n}.png'; bpy.ops.render.render(write_still=True)
