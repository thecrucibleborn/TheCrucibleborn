# Starts the bench with the screens you name: bash start.sh plain,marks,issue
cd "$(dirname "$0")"; curl -s -m 5 localhost:9200/quit > /dev/null; sleep 1
for p in $(pgrep -f playwright_chromiumdev_profile); do kill $p 2> /dev/null; done; sleep 1
LOG=/tmp/bench.log; rm -f $LOG; (ONLY=$1 setsid nohup node live.mjs > $LOG 2>&1 &)
for i in $(seq 1 60); do grep -q "live up" $LOG 2> /dev/null && break; sleep 2; done; grep -v ready $LOG | tr '\n' ' '
