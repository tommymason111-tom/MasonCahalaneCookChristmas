S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
while ! grep -q "made tan" $S/peo/mk2.log; do sleep 3; done
bash $S/peo/build.sh potts tan mensah rao small | grep points | cut -c100-200
(bash $S/peo/astc.sh potts mensah rao small tan | cut -c1-90) & bash $S/peo/sh.sh potts mensah rao small tan | grep "corners\|ERR"; wait; echo ALLDONE $(date +%T)
