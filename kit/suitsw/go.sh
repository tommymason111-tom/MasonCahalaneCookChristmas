# go.sh id... : cut, draw and pack quickly, two at a time
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/t/suits; export SUITS_WORK=$S/suitsw OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
for i in "$@"; do ( rm -f $S/suitsw/ok_$i; timeout 400 $S/bl/venv/bin/python tools/suits/make.py $i > $S/suitsw/make_$i.log 2>&1 && QUICK=1 $S/bl/venv/bin/python tools/suits/pack.py $i >> $S/suitsw/make_$i.log 2>&1 && touch $S/suitsw/ok_$i ) & done; wait
