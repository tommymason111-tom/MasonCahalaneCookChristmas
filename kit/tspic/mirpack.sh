# mirpack.sh <folder of mi_*.png as taken>: the right way up into $SURF_WORK, packed, fingerprinted
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/t/tewkes; export SURF_WORK=$S/tssurf
$S/bl/venv/bin/python - "$1" <<'P'
import sys, glob, os
from PIL import Image
for p in glob.glob(sys.argv[1] + '/m[is]_*.png'): Image.open(p).convert('RGB').transpose(Image.FLIP_TOP_BOTTOM).save(os.environ['SURF_WORK'] + '/' + os.path.basename(p)[:-4] + '_c.png'); print(os.path.basename(p))
P
$S/bl/venv/bin/python tools/surfaces/pack.py ${2:-mirrors}; python3 $S/tspic/packs.py
