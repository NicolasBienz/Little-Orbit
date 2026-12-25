#!/bin/sh
# places.sh PORT world [quality] : a DEV=0 test page at 1080p, straight to that world with places.js loaded (then r.sh eval 'PLACE.round("here")' ...)
cd "$(dirname "$0")/../.."; P=$1; export UP_PORT=$P; mkdir -p /tmp/op; cp tools/lead/* /tmp/op/
curl -s -m 110 -X POST --data '1920,1080' localhost:$P/reload;echo
sh /tmp/op/crgo.sh $P | tail -1; sh /tmp/op/fw.sh $P /tmp/op/crst.js
for f in tools/worlds/go.js tools/items/bench.js tools/perf/home.js tools/perf/places.js;do sh tools/items/r.sh file $f >/dev/null;done
sh tools/items/r.sh eval "PLACE.q('${3:-medium}')+' '+GOTO('$2')+' '+NODRAW(400,.05)";echo
