#!/bin/sh
# stf.sh out.jpg file.js : run a js file that returns a dataURL
cd /tmp/tests; ./q.sh file $2 > /tmp/st.txt; python3 - "$1" <<'P'
import sys,base64
s=open('/tmp/st.txt').read().strip().strip('"')
if not s.startswith('data:'):print(s[:900])
else:open(sys.argv[1],'wb').write(base64.b64decode(s.split(',')[1]))
P
