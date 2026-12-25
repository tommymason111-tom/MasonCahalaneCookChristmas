import bpy, numpy as np
W='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/suitsw/'; R=W+'../t/suits/assets/hands/'
for sd in('left','right'):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=R+sd+'.glb')
    for o in bpy.data.objects:
        if o.type=='MESH':
            m=o.data; print(sd,o.name,len(m.vertices),len(m.polygons)); v=np.array([o.matrix_world@w.co for w in m.vertices]); print(v.min(0),v.max(0)); uv=np.array([l.uv for l in m.uv_layers[0].data]); print('uv',uv.min(0),uv.max(0)); np.savez(W+'hand_'+sd+'.npz',v=v,uv=uv,lv=np.array([l.vertex_index for l in m.loops]))
        if o.type=='ARMATURE' and sd=='left':
            for b in o.data.bones: print('  ',b.name,[round(x,4) for x in (o.matrix_world@b.head_local)])
    for im in bpy.data.images: print(im.name,im.size[:])
