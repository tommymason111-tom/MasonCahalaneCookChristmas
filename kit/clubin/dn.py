import bpy, numpy as np, os, time
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
Z=np.load(os.environ['W']+'/clubin_light.npz')['lm']; H,W=Z.shape[:2]
im=bpy.data.images.new('n',W,H,float_buffer=True,alpha=False); im.colorspace_settings.name='Non-Color'; im.pixels.foreach_set(np.dstack([Z,np.ones((H,W),'f4')]).astype('f4').ravel()); im.update()
print([n for n in dir(bpy.types) if n.startswith('CompositorNodeD') or 'OutputFile' in n or n=='NodeGroupOutput'][:20], hasattr(s,'compositing_node_group'), hasattr(s,'node_tree'))
g=bpy.data.node_groups.new('c','CompositorNodeTree'); g.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor'); s.compositing_node_group=g
a=g.nodes.new('CompositorNodeImage'); a.image=im; d=g.nodes.new('CompositorNodeDenoise'); print([i.name for i in d.inputs],[p for p in d.bl_rna.properties.keys() if p not in ('rna_type',)][-8:]); o=g.nodes.new('NodeGroupOutput'); g.links.new(a.outputs[0],d.inputs[0]); g.links.new(d.outputs[0],o.inputs[0])
s.render.compositor_device='CPU'; print(s.render.compositor_device)
c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); s.collection.objects.link(co); s.camera=co; s.render.resolution_x=W; s.render.resolution_y=H; s.render.resolution_percentage=100; s.render.use_compositing=True; s.render.engine='BLENDER_WORKBENCH' if 0 else 'CYCLES'
import addon_utils; addon_utils.enable('cycles'); s.cycles.samples=1; s.cycles.device='CPU'; s.view_settings.view_transform='Standard'; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_depth='32'; s.render.filepath=os.environ['W']+'/dn.exr'; t=time.time(); bpy.ops.render.render(write_still=True); r=bpy.data.images.load(s.render.filepath); r.colorspace_settings.name='Non-Color'; q=np.empty(W*H*4,'f4'); r.pixels.foreach_get(q); q=q.reshape(H,W,4)[...,:3]; print('took',time.time()-t,Z.mean((0,1)),q.mean((0,1)))
from PIL import Image
f=lambda a:(np.sqrt(np.clip(a/4,0,1))*255).astype('u1')[::-1]; Image.fromarray(np.hstack([f(Z),f(q)])).resize((1600,800)).save(os.environ['W']+'/dn.png')
