# make.py's pictures as a camera would show them (the same as the hallway's: tools/hall/pack.py), side by side to look at: python look.py <where> <out.png> <height> <which...>
import sys, os; import bpy, numpy as np; from PIL import Image
bpy.ops.wm.read_factory_settings(use_empty=True); SC = bpy.context.scene; SC.view_settings.view_transform = 'AgX'; SC.view_settings.look = 'AgX - Medium High Contrast'; SC.view_settings.exposure = float(os.environ.get('EXPOSE', '1.05')); SC.render.image_settings.file_format = 'PNG'; SC.render.image_settings.color_depth = '16'; SC.render.image_settings.color_mode = 'RGB'
def view(a):
    """light in, 0..1 screen colours out"""
    h, w = a.shape[:2]; i = bpy.data.images.new('v', w, h, float_buffer=True); i.colorspace_settings.name = 'Linear Rec.709'; b = np.ones((h, w, 4), 'f4'); b[..., :3] = a[::-1]; i.pixels.foreach_set(b.ravel()); i.update(); p = f'/tmp/_view{os.getpid()}.png'; i.save_render(p, scene=SC); bpy.data.images.remove(i)
    j = bpy.data.images.load(p); j.colorspace_settings.name = 'Non-Color'; o = np.zeros(h * w * 4, 'f4'); j.pixels.foreach_get(o); bpy.data.images.remove(j); os.remove(p); return o.reshape(h, w, 4)[::-1, :, :3].copy()
if __name__ == '__main__':
    W, out, H = sys.argv[1], sys.argv[2], int(sys.argv[3]); L = []
    for n in sys.argv[4:]: a = np.load(f'{W}/{n}.npy').astype('f4')[..., :3]; i = Image.fromarray((np.clip(view(a), 0, 1) * 255).astype('u1')); L.append(i.resize((round(i.width * H / i.height), H), Image.LANCZOS)); print(n, a.reshape(-1, 3).mean(0).round(3))
    s = Image.new('RGB', (sum(i.width + 8 for i in L), H), (120, 100, 80)); x = 0
    for i in L: s.paste(i, (x, 0)); x += i.width + 8
    s.save(out)
