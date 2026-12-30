#!/bin/sh
# armor.sh start      the page loaded afresh, a grown-up game on New Home, the helpers of armor.js in it (UP_PORT: which test browser)
cd "$(dirname "$0")/../.." || exit 1
r="sh tools/items/r.sh"
[ "$1" = start ] && { $r reload 1280,720; $r file tools/worlds/go.js; $r file tools/weapons/armor.js; $r eval 'AHOME()'; }
