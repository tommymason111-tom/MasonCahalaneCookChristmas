#!/bin/bash
# farpy.sh LABEL ROOT script.py args...   : runs it on one of the other computers and leaves what it made in $S/hm/farm/LABEL/ (say @OUT for the folder it's to write to)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; L=$1; R=$2; shift 2; TO=${TO:-1500} bash $S/far/far.sh nodraw $R t_py.js $L $L "$@" > $S/hm/farm/$L.log 2>&1; C=$?; cd $S/hm/farm/$L 2>/dev/null && python3 - <<'P'
import glob, os, re
for f in sorted({re.sub(r'\.\d+\.bin$', '', p) for p in glob.glob('*.bin')}):
    n = sorted(glob.glob(f + '.*.bin'), key=lambda p: int(p.split('.')[-2])); open(f, 'wb').write(b''.join(open(p, 'rb').read() for p in n)); [os.remove(p) for p in n]
P
echo "$L code $C" >> $S/hm/farm/$L.log; exit $C
