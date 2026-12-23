#!/bin/bash
# people.sh ROOT TAG : the family, both houses, every way
cd $(dirname $0); for p in sandybay tewkes; do SUF=_a ./seq.sh $1 $2 t_people $p 40 stand,live,drop >/dev/null; SUF=_b ./seq.sh $1 $2 t_people $p 40 fling,under,deep >/dev/null; done
for f in r_$2_t_people_*; do echo "## $f"; grep -h "looked at\|FAILED\|error" $f | cut -c1-560; done
