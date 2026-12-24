#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; export THINGS_WORK=$S/scw ASTC=$S/astc/v/bin/python ASTC_BLOCKS=6,6 ONLY="$1"; cd $S/t/xpark/tools/things; nice -n 5 $S/bl/venv/bin/python pack.py; ls -la $S/t/xpark/assets/things/$1*
