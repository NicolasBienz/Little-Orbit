#!/bin/sh
# v.sh out.jpg W 'js→dataURL' ['js' ...]     several pictures in one sheet, two a row, each W wide
O=$1;W=$2;shift 2;I=0;rm -f /tmp/_v*.jpg;for J in "$@";do I=$((I+1));sh "$(dirname "$0")/../pic.sh" "$J" /tmp/_v$(printf %02d $I).jpg;done
python3 -c "
import glob;from PIL import Image
L=[Image.open(f).convert('RGB') for f in sorted(glob.glob('/tmp/_v*.jpg'))];W=$W
if L:
 L=[m.resize((W,int(m.height*W/m.width)),Image.LANCZOS) for m in L];n=min(int('${COLS:-2}'),len(L));h=max(m.height for m in L);o=Image.new('RGB',(W*n,h*((len(L)+n-1)//n)))
 for i,m in enumerate(L):o.paste(m,(i%n*W,i//n*h))
 o.save('$O',quality=88)"
