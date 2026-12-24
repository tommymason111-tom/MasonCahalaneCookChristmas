# waits (up to $1 s) until nobody else's test browser is running
for i in $(seq ${1:-90}); do n=$(pgrep -fc "chrome-headless-shell.real.*--type=gpu-process"); [ "$n" = 0 ] && { echo "idle after ${i}s, load $(cut -d' ' -f1 /proc/loadavg)"; exit 0; }; sleep 1; done; echo "still busy ($n), load $(cut -d' ' -f1 /proc/loadavg)"
