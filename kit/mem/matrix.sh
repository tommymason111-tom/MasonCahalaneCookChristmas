cd "$(dirname "$0")"; export ROOT=$1; for i in 0 1 2; do node run.cjs t_matrix.js m$i $(cat m$i.txt) > mx$i.log 2>&1 & done; wait
