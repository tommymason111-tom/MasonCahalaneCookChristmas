S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
for f in "$@"; do echo "== $f"; grep -c "LET'S GO" $S/live109/$f.txt; grep "FAIL\|BROKE\|ERR" $S/live109/$f.txt | cut -c1-200 | head -3; sed -n '/SIDE BY SIDE/,$p' $S/live109/$f.txt | cut -c1-420; done; grep "phJ\|phK\|phL" $S/far/status.txt
