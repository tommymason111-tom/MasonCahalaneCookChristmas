import bpy,time
print('cycles',bpy.app.build_options.cycles)
bpy.ops.wm.read_factory_settings(use_empty=True)
try:
    import addon_utils; addon_utils.enable('cycles')
except Exception as e: print('addon',e)
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=16; s.cycles.device='CPU'
bpy.ops.mesh.primitive_plane_add(size=2); o=bpy.context.object; a=o.data.color_attributes.new('lit','FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=a
m=bpy.data.materials.new('m'); m.use_nodes=True; o.data.materials.append(m)
bpy.ops.object.light_add(type='SUN'); bpy.context.object.data.energy=3; bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active=o; o.select_set(True)
t=time.time(); s.render.bake.use_pass_color=False; bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='VERTEX_COLORS'); print('baked',time.time()-t,[tuple(round(c,3) for c in d.color) for d in a.data][:2])
