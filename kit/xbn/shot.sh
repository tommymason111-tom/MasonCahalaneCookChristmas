#!/bin/bash
# shot.sh out.jpg W H view which [lid]
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/xbn; O=$1; shift; nice node --preserve-symlinks --import ./reg.mjs pic.mjs $O.ppm "$@" 2>&1 | tail -4; $S/bl/venv/bin/python -c "
import sys; from PIL import Image; Image.open('$O.ppm').save('$O', quality=88)"; rm -f $O.ppm
