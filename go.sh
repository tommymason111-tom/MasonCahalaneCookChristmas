#!/bin/bash
# go.sh N : keeps this computer's test runner going (always the newest one), and says how it's doing every nine and a half minutes
N=$1; cd "$(dirname "$0")"; git fetch -q --depth 1 origin far-base && git show FETCH_HEAD:worker.py > worker.new.py && if ! cmp -s worker.new.py worker.py || [ ! -e /tmp/far-worker.v2 ]; then cp worker.new.py worker.py; touch /tmp/far-worker.v2; pkill -f "worker.py $N"; pkill -f run.cjs; sleep 2; pkill '^chrome'; pkill '^headless_shell'; fi
pgrep -f "worker.py $N" > /dev/null || (setsid nohup python3 -u worker.py $N >> /tmp/far-worker.log 2>&1 < /dev/null &); sleep ${2:-570}; tail -4 /tmp/far-worker.log | cut -c1-200
