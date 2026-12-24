cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g); ROOT=$(realpath ../vrx) DEV=quest NODRAW=1 NOTRACK=1 timeout 200 node run.cjs t_again.js again > again.log 2>&1; cut -c1-260 again.log
