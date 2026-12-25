#!/bin/bash
# dev.sh script.js outprefix args: quick bare-page look
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; LOCAL=1 TO=${TO:-100} bash $S/crewQ.sh nodraw $S/t/n7 t_inc_dev.js inc1 "$@" 2>&1 | tail -${N:-14}
