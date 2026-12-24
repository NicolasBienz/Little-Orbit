#!/bin/sh
# bench.sh [out.txt]    the furnished home's numbers (bench.js) in the test browser: graphics on High with a small shadow map. up.sh reload first
cd "$(dirname "$0")/../.." || exit 1
r="sh tools/items/r.sh";$r size 1920,1080 >/dev/null
$r file tools/items/lot.js >/dev/null;$r file tools/items/sun.js >/dev/null;$r eval "GFX_Q.high.sh=256;gfxSet('high');0" >/dev/null;$r file tools/items/bench.js
for s in "BENCH.house(0),BENCH.views()" "BENCH.house()" "BENCH.views()" "BENCH.mem()" "BENCH.pauses()";do echo "== $s";$r eval "(()=>{const o=($s);return typeof o==='string'?o:Object.entries(o).map(([k,v])=>k.padEnd(36)+(typeof v==='object'?Object.entries(v).map(([a,b])=>a+' '+(b>=10000?Math.round(b/1000)+'k':b)).join('  '):v)).join('\n')})()";done | tee ${1:-/tmp/bench.txt}
