# sh.sh LABEL cols names... -> $S/gr/LABEL_s.jpg
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/tspic/$1; L=$1; C=$2; shift 2; python3 $S/tr/sheet.py $S/gr/${L}_s.jpg $C $(for n in "$@"; do echo $n.jpg; done)
