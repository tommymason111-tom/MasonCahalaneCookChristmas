# pic.sh name dev q cops fam views [dir]
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
for t in 1 2 3 4; do
TO=280 DEV=$2 timeout 900 bash $S/crew.sh draw ${7:-$S/t/people} t_pp_beside.js $1 $S/peo/pics/$1.jpg $3 $4 $5 $6 > $S/peo/$1.log 2>&1; grep -q "never got" $S/peo/$1.log || break; done
