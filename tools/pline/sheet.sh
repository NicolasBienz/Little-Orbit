#!/bin/sh
# sheet.sh out.jpg : all five styles from two sides each (lot.js, sun.js first). LONG=1: lines of 40 m
O=$1; D=$(mktemp -d); cd "$(dirname "$0")/../.."
for s in ${ST:-m w c t u}; do
 [ $s = u ] && H='PLINE.hand=()=>1;' || H='PLINE.hand=()=>0;'
 sh tools/items/r.sh eval "window.PLS='$s';window.PLD=${PLD:-26};$H 1" >/dev/null; sh tools/items/r.sh file tools/pline/lines.js | sed -n 2p; sh tools/items/r.sh eval "{const r=composer.render;composer.render=()=>{};try{STEP(${N:-20},.05);}finally{composer.render=r;}}1" >/dev/null
 python3 tools/pline/view.py $D/$s.jpg "${V:-[[[22,-14,4],[20,3,2.8],58],[[23,-4,1.9],[20,2.6,4.2],62]]}" ${W:-900}
done
python3 - $D $O <<'E'
import sys,glob
from PIL import Image
L=[Image.open(f) for f in sorted(glob.glob(sys.argv[1]+'/*.jpg'))];w,h=L[0].size;o=Image.new('RGB',(w,h*len(L)))
for i,m in enumerate(L):o.paste(m,(0,i*h))
o.save(sys.argv[2],quality=88)
E
