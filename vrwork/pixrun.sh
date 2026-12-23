# pictures of both houses with the code as it is now, compared with the base set. $1 tag  $2 = hi: the phone's set too
cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g); R=$(realpath ../vrx)
for p in sandybay tewkes; do ROOT=$R DEV=quest NOTRACK=1 timeout 240 node run.cjs t_pix.js pix $1 $p 2>&1 | cut -c1-${3:-260}; done; python3 pixcmp.py base $1
if [ "$2" = hi ]; then for p in sandybay tewkes; do ROOT=$R DEV=iphone NOTRACK=1 timeout 260 node run.cjs t_pix.js pix ${1}hi $p high 2>&1 | cut -c1-200; done; python3 pixcmp.py basehi ${1}hi; fi
