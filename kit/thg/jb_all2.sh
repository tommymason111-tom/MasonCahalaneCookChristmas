S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; J=$S/sw/jobs; r() { local l=$1; shift; echo "== $l"; "$@" 2>&1 | cut -c1-260 | tail -${N:-6}; }
for p in sandybay tewkes; do
N=14 r taps_$p env TO=200 DEV=iphone bash $S/crew.sh nodraw $J ../palm/t_taps.js jt_$p $p michael,michael2,jimmy2,charli2,sophie2,paul2,karen2,lisa2,joan2,teddy2
N=5 r play2_$p env TO=200 DEV=iphone bash $S/crew.sh nodraw $J t_play2.js jp_$p $p hangry
N=5 r err_$p env TO=100 DEV=pc bash $S/crew.sh nodraw $J t_err.js je_$p $p
N=22 r flat_$p env TO=280 DEV=iphone bash $S/crew.sh nodraw $J ../fav/t_flat.js jl_$p $p all do
N=8 r board_$p env TO=150 DEV=quest bash $S/crew.sh nodraw $J t_jb_board.js jbb_$p $p 0
N=5 r dev_$p env TO=150 DEV=iphone bash $S/crew.sh nodraw $J t_jb_dev.js jbd_$p $p 0
N=14 r vr_$p env TO=280 DEV=quest bash $S/crew.sh nodraw $J ../fav/t_vr.js jv_$p $p karen2,sophie2,paul2,charli2,michael2,lisa2,joan2 0 right
for w in do walk leave far; do N=3 r jf_${w}_$p env TO=100 DEV=iphone bash $S/crew.sh nodraw $J t_jb_flat.js jf_$w $p michael,jimmy2 $w; done
for v in "michael left x" "michael right x" "michael left grip" "michael left lazy" "michael left loose" "michael left off" "michael left off2" "jimmy2 right x" "jimmy2 left wrong" "jimmy2 right lazy" "jimmy2 right off"; do set -- $v; N=2 r jv_${1}_${2}_${3}_$p env TO=110 DEV=quest bash $S/crew.sh nodraw $J t_jb_vr.js jv $p $1 0 $2 tommy $3; done
done
N=26 r menu env TO=280 DEV=iphone bash $S/crew.sh nodraw $J ../pthw/t_fmenu.js jm
echo ALLDONE
