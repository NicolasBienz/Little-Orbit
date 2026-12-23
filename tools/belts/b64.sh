#!/bin/sh
# b64.sh in.txt out.jpg
python3 -c "
import base64,re,sys
s=open('$1').read();m=re.search(r'base64,([A-Za-z0-9+/=]+)',s)
open('$2','wb').write(base64.b64decode(m.group(1))) if m else print(s[:400])"
