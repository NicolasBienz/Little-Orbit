#!/bin/sh
# play it like a first-timer: do.sh out.jpg '[["click",x,y],["key","r"],...]' real mouse and keys (tools/items/serve.py /do), then what the screen says and a picture
D="$(dirname "$0")/.."
printf '%s' "$2" | curl -s -m 100 -X POST --data-binary @- localhost:${UP_PORT:-8771}/do; echo
sh $D/items/r.sh file $D/belts/tray.js; sh $D/items/r.sh shot $1
