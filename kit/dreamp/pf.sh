#!/bin/bash
# pf.sh whos whats  pictures of them in game (comma lists), into dreamp/pics/<who>_<what>.jpg
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; TO=${TO:-200} DEV=${DEV:-quest} bash $S/crew.sh draw $S/sw/d-people t_pf_pose.js pf $S/dreamp/pics $1 $2 2>&1 | grep -v 'KHR_parallel\|404\|no errors' | cut -c1-500
