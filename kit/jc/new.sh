#!/bin/bash
# what's come back since last time
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/jc/o; touch ../seen
for f in *.txt; do [ -s $f ] || continue; grep -qx $f ../seen && continue; echo $f >> ../seen; echo "### $f"; python3 - $f <<'P'
import sys,re
s=open(sys.argv[1]).read(); s=re.sub(r'"data:image[^"]*"','"IMG"',s)
n=sys.argv[1]
for l in s.split('\n'):
    if l.startswith('    at') or 'strips could not be checked' in l or 'listeners {' in l and 0: continue
    if n.startswith('ui_') and not ('OVER' in l or re.search(r'\d+x\d+ ',l) or 'ERR' in l or 'FAIL' in l or 'crash' in l): continue
    if n.startswith('perf') and not re.search(r'moving it on|FAIL|ERR|lounge \{|club \{|park \{',l): continue
    if n.startswith('play') and re.search(r'not as it was|  said|picture|page \{| cast |most items',l): continue
    l=re.sub(r' listeners \{.*','',l)
    print(l[:700])
P
done
