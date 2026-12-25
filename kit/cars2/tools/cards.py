import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/title/tools/things'); import cabin, numpy as np, os
from autokit import WORK
for c in sys.argv[1:]:
    f=lambda k: f'{WORK}/out/{c}{k}.npz'; D={k:dict(np.load(f(k))) for k in ('','-in')}; cabin.cards(c,D); np.savez_compressed(f('-in'),**D['-in'])
