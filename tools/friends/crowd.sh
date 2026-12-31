#!/bin/sh
# crowd.sh PORT [diner|store|hotel|zoo|park|fac|rest|spa|show]  (rest, spa, show: everything the skills Restaurant, Hotel and Zoo bring): two pages (tools/friends/serve.py), a small planet with that business, the second page visits the first. After it: crowd.js in both pages.
P=${1:-8771};K=${2:-diner};D=$(cd "$(dirname "$0")/../.." && pwd);H=localhost:$P
f(){ curl -s -m 200 -X POST --data-binary @"$D/$2" $H/$1;echo; }; e(){ printf '%s' "$2" | curl -s -m 200 -X POST --data-binary @- $H/$1;echo; }
w(){ i=0;while [ $i -lt ${3:-40} ];do case "$(e $1 "$2")" in true*) return 0;; esac;sleep 1;i=$((i+1));done;echo "waited too long: $2";return 1; }
e again '' >/dev/null; e b/close '' >/dev/null; f eval tools/items/lot.js | head -3; [ $K = diner ] && f eval tools/restaurant/lot/house.js; [ $K = diner ] || f eval tools/biz/biz.js
f eval tools/party/two.js >/dev/null; f eval tools/friends/world.js >/dev/null; f eval tools/friends/standin.js; f eval tools/friends/crowd.js
e eval 'LIVE(1)'
if [ $K = diner ];then e eval 'window.START=0;rslStop();rstDev("tst")';w eval '!!RSL.V&&!RSL.job' 60;f eval tools/restaurant/lot/start.js | cut -c1-200;e eval 'START({waiter:2,cook:2,cashier:1,dish:1})';e eval 'CRW.floors()';elif [ $K = rest ];then f eval tools/restaurant/lot/house.js;e eval 'window.START=0;rslStop();rstDev("tst")';w eval '!!RSL.V&&!RSL.job' 60;for x in start skill stage resv;do f eval tools/restaurant/lot/$x.js | cut -c1-120;done;e eval 'SKH(1);rslStop();rstDev("tst")' | cut -c1-300;w eval '!!RSL.V&&!RSL.job&&!!RSL.ready' 60;e eval 'CRW.rest()';e eval 'CRW.floors()'
elif [ $K = spa ];then f eval tools/biz/hotel-things.js;e eval "CRW.spa(['htkey','htcon','htphone','htshoe','htbuf','htcof','htbar','htsauna','httub','htmass','htbarb','httread'])" | cut -c1-300
elif [ $K = show ];then for x in zoo_new hotel-things zoo_things zoo_show zoo_photo;do f eval tools/biz/$x.js | cut -c1-120;done;e eval 'ZPUP()' | cut -c1-300;e eval 'CRW.floors()'
elif [ $K = fac ];then e eval 'CRW.fac()';else e eval "CRW.biz('$K')" | cut -c1-900;w eval "!JSON.parse(BSTAT('$K')).miss.length||(BSIGN('$K'),false)" 30;fi
e eval 'CRW.farm()'
[ -n "$HOSTONLY" ] && exit 0
e b/open '' | cut -c1-200;f b/eval tools/party/two.js >/dev/null;f b/eval tools/friends/world.js >/dev/null;f b/eval tools/friends/standin.js;f b/eval tools/friends/crowd.js
e eval 'LINE_WIRE.ms=60;LINE_WIRE.jit=25;LINE_WIRE.loss=.02;CO.open();CO.see().code'
c=$(e eval 'CO.see().code'); e b/eval "LINE_WIRE.ms=60;LINE_WIRE.jit=25;LINE_WIRE.loss=.02;LIVE(1);CO.visit('$c')"
w b/eval 'COV.there()&&!LND.on' 90;e b/eval 'exitRocketQuiet();1';e b/eval 'FRDnow()' | cut -c1-600
