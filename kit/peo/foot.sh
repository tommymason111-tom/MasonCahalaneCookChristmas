S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
for t in 1 2 3 4; do TO=280 DEV=quest timeout 900 bash $S/crew.sh draw $S/t/people t_pf_foot.js ft medium > $S/peo/ft.log 2>&1; grep -q "never got" $S/peo/ft.log || break; done
