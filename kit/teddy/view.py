import bpy, sys, math, mathutils
a=sys.argv[-1:] ; src,out=sys.argv[-2],sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
o=[q for q in bpy.context.scene.objects if q.type=='MESH']; S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=12; S.cycles.device='CPU'; S.render.resolution_x=S.render.resolution_y=560; S.render.threads_mode='FIXED'; S.render.threads=2
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(0.55,0.6,0.7,1); w.node_tree.nodes['Background'].inputs[1].default_value=0.9
l=bpy.data.lights.new('s','SUN'); l.energy=2.5; lo=bpy.data.objects.new('s',l); lo.rotation_euler=(0.6,0.3,0.5); S.collection.objects.link(lo)
c=bpy.data.cameras.new('c'); c.type='ORTHO'; co=bpy.data.objects.new('c',c); S.collection.objects.link(co); S.camera=co; S.view_settings.view_transform='Standard'
def shot(n,d,t,s):
    d=mathutils.Vector(d).normalized(); co.location=mathutils.Vector(t)+d*3; co.rotation_euler=d.to_track_quat('Z','Y').to_euler(); c.ortho_scale=s; S.render.filepath=f'{out}/{n}.png'; bpy.ops.render.render(write_still=True)
C=(0,0,0.37)
shot('0side',(0,-1,0),C,1.1); shot('1front',(1,0,0.05),C,0.9); shot('2q',(1,-1,0.5),C,1.1); shot('3face',(1,-0.15,0.1),(0.33,0,0.6),0.36); shot('4back',(-1,-0.6,0.4),C,1.1); shot('5under',(0.3,-0.6,-1),C,1.1); shot('6top',(0,0,1),C,1.1); shot('7mouth',(1,0,-0.35),(0.42,0,0.56),0.24)
