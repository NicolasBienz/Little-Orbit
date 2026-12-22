#!/bin/sh
# renders the pictures named (default: all nine) at $PX into $OUT
cd "$(dirname "$0")"; OUT=${OUT:-/tmp/pi}; PX=${PX:-720}
for n in ${*:-killer builder automator wizard miner explorer manager roleplayer completionist swim run jump warp scout}; do
  /tmp/bl/bin/python icons.py -- $n $OUT/$n.png $PX > $OUT/$n.log 2>&1 || echo "FAILED $n: $(grep -a 'Error\|error' $OUT/$n.log | grep -v EGL | tail -2)"; done; echo done
