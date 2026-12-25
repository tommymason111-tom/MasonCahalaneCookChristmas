#!/bin/bash
# far.sh draw|nodraw ROOT test.js LABEL args...   exactly as crew.sh / crewQ.sh (same words, same output, same exit code, TO= and DEV= too), but another computer runs it: no turn to wait for here. Pictures and files it makes under the scratchpad come back to the same places.
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; F=$S/far; shift; R=$1; T=$2; shift 2; case $R in /*) ;; *) R=$S/$R;; esac; I=00$(date +%s%N | cut -c5-16)$$
python3 - "$I" "$R" "$T" "$@" <<'P'
import sys, os, json
S = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; i, r, t, *a = sys.argv[1:]; t = t if t.startswith('/') else S + '/thg/' + t; assert os.path.exists(t), 'no such test ' + t; assert os.path.exists(r + '/index.html'), 'no game in ' + r
e = {k: os.environ[k] for k in ('ALL', 'AFTER', 'AT', 'BET', 'BREAK', 'CSS', 'DWELL', 'ENOUGH', 'FAROFF', 'FIX', 'HOLD', 'INSTR', 'KEY', 'LINE', 'LOSE', 'MARKS', 'ME', 'MIN', 'MODE', 'NAME', 'NOAGAIN', 'NOPROF', 'OLD', 'OUT', 'PIC', 'PO', 'PRE', 'PROF', 'Q', 'ROOTP', 'S', 'SEC', 'SHELL_ON', 'SIZE', 'SLOW', 'SLOWN', 'SRC', 'SX', 'TAG', 'TEX', 'THR', 'TR', 'VERB', 'VR', 'WAIT', 'XTRA') if k in os.environ}; e['DEV'] = os.environ.get('DEV', 'pc'); p = f'{S}/far/new/{i}.json'; json.dump(dict(id=i, root=r, script=os.path.relpath(os.path.realpath(t), S), args=a, TO=int(os.environ.get('TO', 330)), env=e), open(p + '.t', 'w')); os.replace(p + '.t', p)
P
[ $? = 0 ] || exit 1
for n in $(seq 1 5400); do [ -f $F/res/$I/code ] && break; sleep 1; done; [ -f $F/res/$I/code ] || { echo "no answer from the other computer in 90 minutes"; exit 1; }
cat $F/res/$I/log.txt; C=$(cat $F/res/$I/code); [ -n "$C" ] || { echo "HALF AN ANSWER: run this one again"; C=1; }; exit $C
