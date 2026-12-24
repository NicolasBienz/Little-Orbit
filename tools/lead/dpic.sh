#!/bin/sh
# dpic.sh port "JS returning a dataURL" out.jpg
printf '%s' "$2" > /tmp/op/dp-$1.js; curl -s -m 58 -X POST --data-binary @/tmp/op/dp-$1.js localhost:$1/eval > /tmp/op/dp-$1.txt
python3 - "$1" "$3" <<'PY'
import base64,re,sys
s=open(f'/tmp/op/dp-{sys.argv[1]}.txt').read(); m=re.search(r'data:image/jpeg;base64,([A-Za-z0-9+/=]+)',s)
if m: open(sys.argv[2],'wb').write(base64.b64decode(m.group(1))); print('ok',sys.argv[2])
else: print(s[:600])
PY
