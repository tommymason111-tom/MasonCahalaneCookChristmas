#!/bin/bash
# lev.sh park|level place out w h views... : pictures of the park or a whole house, here
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/ny; export CANNON=$S/lagw/node_modules/cannon-es/dist/cannon-es.js PLACE=$2; w=$1; shift 2; timeout 115 nice node $w.js "$@" 2>&1 | grep -v "simplif\|quality.js:41\|page: at [0-9]* \(build\|lit\)"
