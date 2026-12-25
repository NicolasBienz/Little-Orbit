# smelting by hand with real clicks, a picture of each step
cd /home/user/Little-Orbit; S=${S:-/tmp/mplay}; sh tools/items/r.sh file $S/st1.js; H(){ curl -s -X POST --data "$1" localhost:8771/hand >/dev/null; }; E(){ sh tools/items/r.sh eval "$1"; }
H '[["right",640,360],["step",2]]'; H '[["click",1062,227],["step",2]]'; E "RUNQ(.6);1"; E "window.SNAP(1)"; sh $S/sh.sh q0
for i in 1 2 3 4 5; do H '[["click",640,300]]'; E "RUNQ(.12);1">/dev/null; done; E "window.SNAP(1)"; sh $S/sh.sh q1
E "(()=>{let n=0;while(\$('mcHud')&&/heat/.test(\$('mcHud').innerText)&&n++<120){CLICK(0,.05);RUNQ(.28,.03);}RUNQ(1.6,.04);return n+\$('mcHud').innerText;})()"; E "window.SNAP(1)"; sh $S/sh.sh q2
H '[["down",640,300]]'; E "RUNQ(.5,.03);window.SNAP(1)"; sh $S/sh.sh q3; H '[["up",640,300]]'; E "window.SNAP(1);\$('mcHud').innerText"
python3 -I -c "
from PIL import Image
S='$S/'
m=Image.new('RGB',(1920,1080))
for i in range(4):m.paste(Image.open(S+'q%d.jpg'%i).resize((960,540)),((i%2)*960,(i//2)*540))
m.save(S+'p.jpg')"
