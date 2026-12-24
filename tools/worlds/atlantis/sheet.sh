#!/bin/sh
# sheet.sh out.jpg cols 'JS picture' 'JS picture' ...   several pictures in one
O=$1;C=$2;shift 2;i=0;L="";cd "$(dirname "$0")/../../.."
for j in "$@";do sh tools/items/pic.sh "$j" /tmp/_s$i.jpg;L="$L /tmp/_s$i.jpg";i=$((i+1));done
python3 - "$O" "$C" $L <<'P'
import sys
from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);w=1600//c;I=[]
for p in f:
  try:I.append(Image.open(p))
  except Exception as e:print('no picture',p)
h=max(int(i.height*w/i.width) for i in I);r=(len(f)+c-1)//c
S=Image.new('RGB',(w*c,h*r))
for n,i in enumerate(I):S.paste(i.resize((w,int(i.height*w/i.width))),((n%c)*w,(n//c)*h))
S.save(o,quality=88)
P
