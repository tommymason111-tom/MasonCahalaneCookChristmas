#!/bin/bash
# pz.sh whos whats : poses worked out in the game (no drawing), into dreamp/w/pz
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; TO=${TO:-200} DEV=${DEV:-quest} bash $S/crew.sh nodraw $S/sw/d-people t_pf_posed.js pz $S/dreamp/w/pz $1 $2 ${LOD:-0} 2>&1 | grep -v 'KHR_parallel\|404\|no errors' | cut -c1-500
