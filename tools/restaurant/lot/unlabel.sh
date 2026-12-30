#!/bin/sh
# unlabel.sh PORT    the page of tools/build/start.sh PORT made ready for unlabel.js and unlabel.py
cd "$(dirname "$0")/../../.." || exit 1;export UP_PORT=$1;H=$(mktemp);{ printf 'window.HOUSE=()=>{return ';cat tools/restaurant/lot/house.js;echo '};1'; } > "$H"
for f in tools/biz/biz.js tools/biz/hard.js "$H" tools/restaurant/lot/start.js tools/restaurant/lot/unlabel.js tools/restaurant/lot/storeys.js tools/restaurant/lot/unlabel2.js;do sh tools/items/r.sh file "$f" | tail -1 | cut -c1-120;done;rm -f "$H"
