#!/bin/bash
# pics.sh OUT names(comma, or all1/all2)  : my shots of the worktree as it is now
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; O=$1; P=${PLACE:-tewkes}
R=${ROOT:-$S/t/furnb}
SH=$(python3 - "$2" "$P" <<'P'
import sys, glob
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/furnb/'; w,p=sys.argv[1:]; k='tk' if p=='tewkes' else 'sb'
L=[]; 
for f in sorted(glob.glob(S+'shots_%s*.txt'%k)):
    q=[s.strip() for s in open(f).read().replace('\n',';').split(';') if s.strip()]
    if w=='all': L+=q
    else: L+=[s for s in q if any(s.split(':')[0]==n or (n.endswith('*') and s.startswith(n[:-1])) for n in w.split(','))]
print(';'.join(L))
P
)
cd $R && { [ "$ROOT" ] || python3 tools/stamp.py >/dev/null; }; DEV=${DEV:-quest} bash $S/far/far.sh draw $R fb_pics.js $O out=$O place=$P size=${SIZE:-1000x800} seed=1 "shots=$SH" > $S/furnb/$O.log 2>&1; tail -3 $S/furnb/$O.log
