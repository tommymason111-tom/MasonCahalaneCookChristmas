#!/bin/bash
# build3.sh: the shape files only (as rigged)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/bl/env.sh; export PYTHONDONTWRITEBYTECODE=1 MESHOPT=/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs/meshoptimizer/package
$S/bl/venv/bin/python $S/sw/teddy/tools/teddy/pack.py $S/teddy/work $S/sw/teddy/assets/teddy shape 2>&1 | grep -v "node\|Repars\|elimin\|trace"
