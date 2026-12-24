#!/bin/bash
# build2.sh: rig and shape only (no cutting again, no pictures)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/bl/env.sh; export PYTHONDONTWRITEBYTECODE=1 MESHOPT=/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs/meshoptimizer/package; T=$S/sw/teddy/tools/teddy; W=$S/teddy/work
$S/bl/venv/bin/python $T/rig.py $W && $S/bl/venv/bin/python $T/pack.py $W $S/sw/teddy/assets/teddy shape 2>&1 | tail -1
