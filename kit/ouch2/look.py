import sys; from lib import *
for f in sys.argv[2:]:
    a = load(f'{R}/raw/{f}.mp3'); e = rms(a, 441); m = e.max(); print(f, f'{len(a)/SR:.2f}s peak {np.abs(a).max():.2f}'); print(' '.join(f'{int(x/m*99):02d}' for x in e[::2]))
picture([(f, load(f'{R}/raw/{f}.mp3'), SR) for f in sys.argv[2:]], sys.argv[1], h=220)
