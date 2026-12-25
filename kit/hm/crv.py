import bpy, numpy as np, os
bpy.ops.wm.read_factory_settings(use_empty=True); SC=bpy.context.scene; SC.view_settings.view_transform='AgX'; SC.view_settings.look='AgX - Medium High Contrast'; SC.view_settings.exposure=1.05; SC.render.image_settings.file_format='PNG'; SC.render.image_settings.color_depth='16'
lin=lambda s: np.where(s<=.04045,s/12.92,((s+.055)/1.055)**2.4)
x=np.array([.0005,.001,.002,.005,.01,.02,.04,.08,.16,.3,.6,1.2,2.5,5]); a=np.repeat(x[None,:,None],3,2).astype('f4'); i=bpy.data.images.new('v',len(x),1,float_buffer=True); i.colorspace_settings.name='Linear Rec.709'; b=np.ones((1,len(x),4),'f4'); b[...,:3]=a; i.pixels.foreach_set(b.ravel()); i.update(); i.save_render('/tmp/_c.png',scene=SC)
j=bpy.data.images.load('/tmp/_c.png'); j.colorspace_settings.name='Non-Color'; o=np.zeros(len(x)*4,'f4'); j.pixels.foreach_get(o); s=lin(o.reshape(-1,4)[:,1])
for p,q in zip(x,s): print(f'{p:.4f} -> {q:.4f}  x{q/p:.2f}')
