#!/bin/bash
# the whole cars pack, its phone pictures and all, straight into the worktree
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/t/title/tools/things; ONLY=cars THINGS_WORK=$S/cars2/work ASTC=$S/astc/v/bin/python nice $S/bl/venv/bin/python pack.py; ls -l ../../assets/things/cars* | awk '{s+=$5; print $5,$9} END {print s, "in all; no more than 16858678"}'
