#!/bin/bash
# pic.sh folder shape out.png
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; P=$S/bl/venv/bin/python; H=$S/t/title/tools/hall/titlepic.py; $P $H load $1 $2 2>&1 | grep "^\[\|Error" | tail -3; $P $H show $1 $2 $3 2>&1 | grep "^\[\|Error\|line" | tail -4
