#!/bin/sh
# renders the profession logos named (default: all seven) at $PX into $OUT, two at a time
cd "$(dirname "$0")"; OUT=${OUT:-/tmp/pl2}; PX=${PX:-1400}; export OUT PX; mkdir -p $OUT
echo ${*:-killer automator miner explorer manager roleplayer completionist} | tr ' ' '\n' | xargs -P 2 -I{} sh -c '/tmp/bl/bin/python logos.py -- {} $OUT/{}.png $PX > $OUT/{}.log 2>&1 || { echo FAILED {}; grep -a "Error\|line" $OUT/{}.log | grep -v EGL | tail -4; }'; echo done
