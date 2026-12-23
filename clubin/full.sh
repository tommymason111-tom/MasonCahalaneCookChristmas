#!/bin/bash
S=/tmp/xm; . $S/bl/env.sh; export PYTHONDONTWRITEBYTECODE=1 PARK_WORK=$S/clubin/work ASTC SPP=${SPP:-110}; cd $S/sw/all/tools/park; date > $S/clubin/full.log
nice -n 12 $THINGS_PY clubin.py bake full >> $S/clubin/full.log 2>&1; echo "exit $?" >> $S/clubin/full.log; date >> $S/clubin/full.log
