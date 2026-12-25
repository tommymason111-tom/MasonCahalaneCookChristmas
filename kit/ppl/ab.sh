# ab.sh n : the pile-up with and without the practice, turn about on this computer
S=$(dirname $0)/..; cd $S; for i in $(seq 1 $1); do for a in no yes; do LOCAL=1 TO=100 DEV=quest bash crewQ.sh nodraw $S/t/_next t_pile.js ab_$a$i 3 $a 2>&1 | grep " [123]: picture\|ALL\|ERR"; done; done
