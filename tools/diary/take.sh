#!/bin/sh
# take.sh id ['{r:.7,yaw:.3}'] : takes one portrait on the planet the test browser is on → images/dc_<id>.webp   (OUT=folder to look first)
sh tools/items/r.sh eval "PORTRAIT('$1',${2:-{\}})" | python3 -c "
import sys,base64,os
s=sys.stdin.read().strip().strip('\"');p=os.path.join('${OUT:-images}','dc_$1.webp')
if not s.startswith('data:'):print('$1','nothing:',s[:200]);sys.exit()
b=base64.b64decode(s.split(',')[1]);open(p,'wb').write(b);print(p,len(b))"
