# gather.sh : links every whole piece of light that's back into lit3
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/hm; rm -f lit3/*_[0-9]*
$S/bl/venv/bin/python - <<'P'
import numpy as np, os, glob
for w,f in (('things','Bthings'),('walls','Bwalls'),('floor','floor')):
    ok=[]
    for d in sorted(glob.glob(f'farm/{f}_*')):
        if not os.path.isdir(d): continue
        try: [np.load(p)[k].shape for p in glob.glob(f'{d}/{w}*.npz') for k in np.load(p).files]; assert os.path.exists(f'{d}/{w}.pic.npz')
        except Exception as e: continue
        os.symlink(os.path.abspath(d), f'lit3/{w}_{d.split("_")[-1]}'); ok.append(d.split('_')[-1])
    print(w, ok)
P
