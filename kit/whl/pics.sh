#!/bin/bash
# pictures, holding the drawing turn (lock3, as park.sh does) so only one page draws at a time. args: car what
S=$(dirname $(dirname $(realpath $0))); exec 9>$S/sw/lock3; flock -w ${WAIT:-40} 9 || { echo "no turn yet"; exit 1; }
DEV=quest NODRAW=1 TO=${TO:-75} bash $S/thg/run.sh $S/sw/wheel ../whl/t_pics.js P "$@" 9>&9
