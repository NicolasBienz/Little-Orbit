#!/bin/sh
# bsheet.sh out.jpg cols "<js that gives a picture>" ... : one sheet of pictures from the test browser (e.g. "BPIC([0,20,22],[0,0,16],80)"); BSTEP(...) inside an expression moves time on
o=$1; c=$2; shift 2; d=$(mktemp -d); i=0
for e in "$@"; do i=$((i+1)); sh "$(dirname "$0")/../r.sh" eval "$e" | sed 's/^data:image\/jpeg;base64,//' | base64 -d > $d/$(printf %03d $i).jpg; done
python3 - "$o" "$c" $d <<'P'
import sys,glob
from PIL import Image
L=[Image.open(f) for f in sorted(glob.glob(sys.argv[3]+'/*.jpg'))];c=int(sys.argv[2]);w,h=L[0].size;o=Image.new('RGB',(w*c,h*(-(-len(L)//c))))
for i,m in enumerate(L):o.paste(m,(i%c*w,i//c*h))
o.save(sys.argv[1],quality=85)
P
rm -r $d
