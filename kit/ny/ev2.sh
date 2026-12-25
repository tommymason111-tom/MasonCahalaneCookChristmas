#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; export CANNON=$S/lagw/node_modules/cannon-es/dist/cannon-es.js PLACE=$1 ASK="$2"; cd $S/ny; timeout 100 node ev.js a 760 460 2>&1 | grep -v "page: \|quality.js\|^ready" | cut -c1-5000
