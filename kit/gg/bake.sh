#!/bin/bash
# bake.sh [-q] ids... : in my own work folder, a gentle one
export THINGS_WORK=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/gg/work THINGS_REF=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ref THREADS=2 THINGS_PY=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/bl/venv/bin/python ASTC=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/astc/v/bin/python NODE_PATH=$(npm root -g)
cd /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/guns/tools/things; nice -n 8 bash run.sh guns.py "$@"; rm -rf __pycache__
