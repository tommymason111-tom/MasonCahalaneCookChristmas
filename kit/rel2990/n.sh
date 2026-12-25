cd /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/rel2990/steps
L="n_sm_quest_T n_sm_quest_S n_sm_iphone_T n_sm_iphone_S n_sm_pc_T n_sm_pc_S n_tv_i n_tv_p n_tv_q n_tv_c n_ouch_q n_ouch_i n_slap n_hit n_ch_i n_ch_p n_ch_q $X"
for f in $L; do [ -s $f.txt ] && echo "$f: $(tail -1 $f.txt) $(grep -hE "FAILED|PROBLEMS|ERR|PAGE|MEMORY|WRONG|STUCK|CRASH" $f.txt | grep -v "strips could not\|AudioContext" | cut -c1-260 | head -3 | tr '\n' '|')"; done; echo -n "waiting: "; for f in $L; do [ -s $f.txt ] || echo -n "$f "; done; echo
