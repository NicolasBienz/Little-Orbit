#!/bin/sh
# bossgo.sh port: that browser goes to the Red Monster's hall with all helpers
cd /home/user/Little-Orbit; export UP_PORT=$1; for f in tools/headless/start.js tools/headless/vclock.js tools/headless/plock.js tools/restaurant/pt.js tools/headless/pt.js tools/items/war/go.js tools/items/war/boss.js /tmp/op/bo3.js /tmp/op/bo5.js; do printf '%s ' "$(timeout 30 sh tools/items/r.sh file $f | tail -c 60)"; done; timeout 40 sh tools/items/r.sh eval 'BGO()'; timeout 20 sh tools/items/r.sh eval 'BAT(0,24);1'
