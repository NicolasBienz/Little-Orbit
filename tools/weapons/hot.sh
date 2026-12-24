#!/bin/sh
# hot.sh file.js ...   puts changed weapon files into the running test page without a rebuild (new shapes included), then prints errors
cd "$(dirname "$0")/../.." || exit 1
sh tools/items/r.sh eval 'WPN.hot=(WPN.hot||0)+1;const g0=WPN.g00||(WPN.g00=WPN.geo);WPN.geo=(k,f)=>g0(k+"~"+WPN.hot,f);for(const k in WPN.VM.it){for(const q of ["g","g2"])if(WPN.VM.it[k][q])WPN.VM.it[k][q].removeFromParent();delete WPN.VM.it[k];}window.WHOT&&WHOT();1' >/dev/null
for f in "$@"; do sh tools/items/r.sh file "$f" | cut -c1-200; done
sh tools/items/r.sh errs | grep -v 404 | tail -3 | cut -c1-500
