# full.sh id...: cut, draw and pack for real (the headsets' pictures too)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/t/suits; export SUITS_WORK=$S/suitsw OMP_NUM_THREADS=2 OPENBLAS_NUM_THREADS=2
for i in "$@"; do rm -f $S/suitsw/full_$i; timeout 400 $S/bl/venv/bin/python tools/suits/make.py $i > $S/suitsw/make_$i.log 2>&1 && $S/bl/venv/bin/python tools/suits/pack.py $i >> $S/suitsw/make_$i.log 2>&1 && touch $S/suitsw/full_$i; done
