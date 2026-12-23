#!/bin/sh
# st.sh out.jpg "JS expr returning dataURL"
cd /tmp/tests; ./q.sh eval "$2" > /tmp/st.txt; python3 - "$1" <<'P'
import sys,base64
s=open('/tmp/st.txt').read().strip().strip('"')
if not s.startswith('data:'):print(s[:900])
else:open(sys.argv[1],'wb').write(base64.b64decode(s.split(',')[1]))
P
