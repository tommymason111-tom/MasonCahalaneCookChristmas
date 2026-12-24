#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/sw/club/tools/park; PARK_WORK=$S/club/pbw FONTS=$S/bl/fonts PYTHONDONTWRITEBYTECODE=1 nice -n 5 $S/bl/venv/bin/python builds.py "$@" 2>&1 | tail -${N:-25}
