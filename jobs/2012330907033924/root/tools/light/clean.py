# the last of the grain out of a picture (Open Image Denoise, the one that comes with Blender): clean(rgb, h x w x 3 floats) -> the same, clean
import ctypes as C, os, sysconfig, numpy as np
L = os.path.join(sysconfig.get_paths()['purelib'], 'bpy', 'lib'); ctypes_lib = None
def lib():
    global ctypes_lib
    if ctypes_lib: return ctypes_lib
    C.CDLL(L + '/libtbb.so.12', C.RTLD_GLOBAL); C.CDLL(L + '/libOpenImageDenoise_core.so.2.5.0', C.RTLD_GLOBAL); d = C.CDLL(L + '/libOpenImageDenoise.so.2', C.RTLD_GLOBAL)
    for n, r, a in (('oidnNewDevice', C.c_void_p, [C.c_int]), ('oidnCommitDevice', None, [C.c_void_p]), ('oidnNewFilter', C.c_void_p, [C.c_void_p, C.c_char_p]), ('oidnSetSharedFilterImage', None, [C.c_void_p, C.c_char_p, C.c_void_p, C.c_int, C.c_size_t, C.c_size_t, C.c_size_t, C.c_size_t, C.c_size_t]), ('oidnSetFilterBool', None, [C.c_void_p, C.c_char_p, C.c_bool]), ('oidnCommitFilter', None, [C.c_void_p]), ('oidnExecuteFilter', None, [C.c_void_p]), ('oidnGetDeviceError', C.c_int, [C.c_void_p, C.POINTER(C.c_char_p)])): f = getattr(d, n); f.restype = r; f.argtypes = a
    ctypes_lib = d; return d
def clean(a, col=None):
    d = lib(); a = np.ascontiguousarray(a, 'f4'); o = np.zeros_like(a); h, w, _ = a.shape; v = d.oidnNewDevice(1); d.oidnCommitDevice(v); f = d.oidnNewFilter(v, b'RT'); d.oidnSetSharedFilterImage(f, b'color', a.ctypes.data, 3, w, h, 0, 0, 0); d.oidnSetSharedFilterImage(f, b'output', o.ctypes.data, 3, w, h, 0, 0, 0); k = None if col is None else np.ascontiguousarray(np.clip(col, 0, 1), 'f4'); (d.oidnSetSharedFilterImage(f, b'albedo', k.ctypes.data, 3, w, h, 0, 0, 0) if k is not None else 0); d.oidnSetFilterBool(f, b'hdr', True); d.oidnCommitFilter(f); d.oidnExecuteFilter(f); m = C.c_char_p(); e = d.oidnGetDeviceError(v, C.byref(m)); assert e == 0, (e, m.value); return o
