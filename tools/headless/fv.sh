#!/bin/sh
# fv.sh file.js out.jpg: runs it, saves the sheet it gives back
cd /tmp/tests; ./q.sh file $1 > /tmp/o.txt; python3 -c "
import base64
s=open('/tmp/o.txt').read().strip().strip('\"')
if s.startswith('data:'):open('$2','wb').write(base64.b64decode(s.split(',')[1]));print('ok')
else:print(s[:900])"
