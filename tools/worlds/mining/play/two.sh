# sh two.sh "js1" "js2" : a picture after each, one above the other in p.jpg
S=${S:-/tmp/mplay}; i=0; for e in "$@"; do sh tools/items/r.sh eval "$e" | cut -c1-600; sh $S/sh.sh q$i; i=$((i+1)); done
sh tools/items/r.sh errs | grep -v 404 | tail -4 | cut -c1-400; python3 -I -c "
from PIL import Image
n=$i
m=Image.new('RGB',(1280,720*n))
for i in range(n):m.paste(Image.open('$S/q%d.jpg'%i),(0,i*720))
m.save('$S/p.jpg')"
