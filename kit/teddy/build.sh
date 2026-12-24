#!/bin/bash
# build.sh [shape]: all three steps
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/bl/env.sh; export PYTHONDONTWRITEBYTECODE=1 MESHOPT=/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs/meshoptimizer/package; T=$S/sw/teddy/tools/teddy; W=$S/teddy/work
$THINGS_PY $T/shape.py $S/teddy/in/teddy.glb $W 2>&1 | tail -2 && $S/bl/venv/bin/python $T/rig.py $W | tail -1 && ${PK:-$S/bl/venv/bin/python} $T/pack.py $W $S/sw/teddy/assets/teddy $1
