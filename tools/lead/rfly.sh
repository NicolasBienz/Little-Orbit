#!/bin/sh
# rfly.sh port dest : a fresh page, Creative, a flight there with the clock running inside each frame
cd /home/user/Little-Orbit; curl -s -m 110 -X POST --data '1280,720' localhost:$1/reload; echo; sh /tmp/op/crgo.sh $1 | tail -1; sh /tmp/op/fw.sh $1 /tmp/op/crst.js; sh /tmp/op/fw.sh $1 /tmp/op/rfl2.js; sh /tmp/op/ev.sh $1 "RF1('$2')" 40
