import bpy, sys, numpy as np
exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/teddy/shot.py').read().split("for v in V:")[0])
Z=np.load(__import__('os').environ['LINES'])
m=bpy.data.materials.new('r'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,0,0,1); m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(1,0,0,1)
for n in Z.files:
    cv=bpy.data.curves.new(n,'CURVE'); cv.dimensions='3D'; cv.bevel_depth=0.0012; s_=cv.splines.new('POLY'); q=Z[n]; s_.points.add(len(q)-1)
    for i,p in enumerate(q): s_.points[i].co=(p[0],-p[2],p[1],1)
    cv.materials.append(m); S.collection.objects.link(bpy.data.objects.new(n,cv))
exec("for v in V:"+open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/teddy/shot.py').read().split("for v in V:")[1])
