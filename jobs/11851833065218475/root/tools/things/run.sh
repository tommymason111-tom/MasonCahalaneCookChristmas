#!/bin/bash
# run.sh file.py [-q] id...   : makes them, only the lines that matter shown
cd "$(dirname "$0")" && timeout 9000 ${THINGS_PY:-python3} "$@" 2>&1 | grep -v "cycles  \|Baking map\|Saved: \|^ *$\|^Info\|CUEW\|render   "
