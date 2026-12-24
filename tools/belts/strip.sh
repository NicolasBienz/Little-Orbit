#!/bin/sh
# strip.sh out.jpg 'eye;target;fov' [frames] [seconds between]: a film strip of the test lot (points as in shots.sh); each frame is drawn after the belts have run on for that long
o=$1;v=$2;n=${3:-6};s=${4:-.25};d=$(mktemp -d);h=$(dirname "$0")
for i in $(seq 1 $n); do sh $h/../items/r.sh eval "RAN_(Math.round($s/.05));1" >/dev/null; sh $h/shots.sh $d/$(printf %02d $i).jpg "$v" 640 >/dev/null; done
python3 - "$o" $d/*.jpg <<'P'
import sys
from PIL import Image
L=[Image.open(f).convert('RGB') for f in sys.argv[2:]];c=3 if len(L)>4 else 2;w,h=L[0].size;r=-(-len(L)//c);O=Image.new('RGB',(w*c,h*r))
for i,a in enumerate(L):O.paste(a,(i%c*w,i//c*h))
O.save(sys.argv[1],quality=88)
P
rm -r $d
