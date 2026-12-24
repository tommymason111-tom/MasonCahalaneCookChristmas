S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; rm -f $S/crn/$1.done
bash $S/crn/hop.sh ${2:-$S/t/crash} $1 25 72 '' 7 8 9 > /dev/null; echo done > $S/crn/$1.done
