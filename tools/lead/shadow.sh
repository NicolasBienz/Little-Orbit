#!/bin/sh
# names that one file puts on window (window.X=...) while another file declares its own X at the top level: the game then uses the declared one and the other is never heard of (that hid CRITICAL and the hit marker once).
#   sh tools/lead/shadow.sh PORT      (a test browser with the build loaded)   prints nothing but "ok" when all is well
P=${1:-8772}; cd "$(dirname "$0")/../.."
python3 - > /tmp/shadow.js <<'PY'
import re,glob
n=set()
for f in glob.glob('src/js/*.js'):
    n|=set(re.findall(r'(?:window|globalThis)\.([A-Za-z_$][\w$]*)\s*=(?!=)',open(f,encoding='utf8').read()))
print('(()=>{const o=[];'+''.join("try{if(%s!==window.%s&&window.%s!==undefined&&!(typeof %s==='number'))o.push('%s');}catch(e){}"%(x,x,x,x,x) for x in sorted(n))+"return o.length?'SHADOWED: '+o.join(' '):'ok';})()")
PY
UP_PORT=$P sh tools/items/r.sh file /tmp/shadow.js
