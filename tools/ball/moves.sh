cd "$(dirname "$0")/../.."
for k in $1; do timeout 50 sh tools/items/pic.sh "window.PRE=null;STRIP((H,W,me)=>{W.hoopFor=()=>W.S.hoops[0];BALP.put(me,0,0,Math.PI);me.act=null;me.has=null;me.hand=0;me.sta=1;me.slow=0;me.burst=0;W.take(me,'none');for(let i=0;i<12;i++)W.step(.03);BPL.move(W,me,'$k')},TT(0,.62,9),[.7,.95,-2.6,0,.72,0],32,213,300,9)" /tmp/mv_$k.jpg; done
