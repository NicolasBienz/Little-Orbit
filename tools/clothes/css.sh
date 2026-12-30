#!/bin/sh
# css.sh : puts src/css/z-clothes.css into the running test browser without a build
cd "$(dirname "$0")/../.." || exit 1
python3 - <<'P' | curl -s -m 60 -X POST --data-binary @- localhost:${UP_PORT:-8771}/eval
import json;print("(()=>{let e=document.getElementById('hotcss')||document.head.appendChild(Object.assign(document.createElement('style'),{id:'hotcss'}));e.textContent=%s;document.body.append(e);return 1;})()"%json.dumps(open('src/css/z-clothes.css').read()))
P
