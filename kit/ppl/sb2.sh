#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; O=$S/ppl/sb2; R=$S/t/sbn; export FIRST=1
go() { local d=$1 to=$2 t=$3 l=$4; shift 4; (DEV=$d TO=$to bash $S/far/far.sh nodraw $R $t $l "$@" > $O/$l.txt 2>&1; echo "exit $?" >> $O/$l.txt) & sleep 0.4; }
n=1; for w in tommy:tewkes:roam karen:tewkes:hangry tommy:sandybay:roam karen:sandybay:hangry lisa:sandybay:fling paul:tewkes:fling; do go quest 400 t_shlist.js SCsh$n out=shsc$n who=$w; n=$((n+1)); done
go quest 500 t_mapkey.js SCmqs sandybay; go iphone 500 t_mapkey.js SCmis sandybay; go quest 500 t_mapkey.js SCmqt tewkes; go iphone 500 t_mapkey.js SCmit tewkes
go quest 400 t_smoke.js SCsqs sandybay roam; go iphone 400 t_smoke.js SCsis sandybay roam; go pc 400 t_smoke.js SCspt tewkes roam; go iphone 400 t_smoke.js SCsit tewkes hangry
wait
