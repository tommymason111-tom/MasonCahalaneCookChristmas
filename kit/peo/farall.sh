S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; P=$S/t/people
r() { local n=$1; shift; rm -f $S/peo/$n.log; ( "$@" > $S/peo/$n.log 2>&1; echo QDONE $? >> $S/peo/$n.log ) & }
export TO=330
r tear4 bash $S/crewQ.sh nodraw $P t_pp_tear.js tear 0,1,2,3,4
DEV=quest r g2 bash $S/crewQ.sh nodraw $P t_pf_game.js g2 medium
DEV=quest r ft2 bash $S/crewQ.sh draw $P t_pf_foot.js ft2 medium
DEV=quest r f2 bash $S/crewQ.sh draw $P t_pp_beside.js f2 $S/peo/pics/f2.jpg medium 1,4 paul,sophie stand,run,aim,face,back
DEV=quest r f4 bash $S/crewQ.sh draw $P t_pp_beside.js f4 $S/peo/pics/f4.jpg medium 2,3 paul,sophie stand,walk,aim,face,hand,back
DEV=pc r f3 bash $S/crewQ.sh draw $P t_pp_beside.js f3 $S/peo/pics/f3.jpg high 1,4 paul,sophie stand,back,face,aim
r nt0 bash $S/crewQ.sh nodraw $S/peo/nmix t_pp_tear.js nt0 0,1,2,3,4 'medium&nomend'
r nt1 bash $S/crewQ.sh nodraw $S/peo/nmix t_pp_tear.js nt1 0,1,2,3,4
wait
