#!/bin/sh
# pic.sh 'JS that returns a data URL' out.jpg       e.g.  pic.sh 'CAT(0,24)' /tmp/c.jpg   (after r.sh file cat.js)
printf '%s' "$1" | curl -s -m 280 -X POST --data-binary @- localhost:${UP_PORT:-8771}/eval | python3 -c "
import sys,base64;s=sys.stdin.read();open('$2','wb').write(base64.b64decode(s.split('base64,')[1].strip().strip('\"'))) if 'base64,' in s else print(s[:600])"
