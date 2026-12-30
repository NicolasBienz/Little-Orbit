#!/bin/sh
# p.sh name 'hand json' ['js after']  ; BIG=1 also a 1920x1080 picture name_b.jpg
R=tools/items/r.sh
o=$(sh $R hand "$2"); [ "$o" = ok ] || echo "HAND: $o"
[ -n "$3" ] && sh $R eval "$3"
sh $R eval 'window.DRAW=true;STEP(2,.01);window.DRAW=false;const _t=(window.VC?VC.t/1000:0),_r=Object.entries(profile.res||{}).filter(x=>x[1]).map(x=>x.join(":")).join(" ");`t ${(_t/60).toFixed(1)}min ₵${state.credits} ${here()} ${fp?"fp"+(fp.tp?" tp":"")+(fp.sit?" sit":"")+(fp.swim?" swim":""):"nofp"} [${_r}] msg ${JSON.stringify(TL.splice(0))} cls ${document.body.className}`'
sh $R errs | grep -v 404 | grep -v '^none$'
sh $R shot /tmp/w/$1.jpg
if [ -n "$BIG" ]; then sh $R size 1920,1080 >/dev/null; sh $R eval 'window.dispatchEvent(new Event("resize"));window.DRAW=true;STEP(2,.02);window.DRAW=false;0' >/dev/null; sh $R shot /tmp/w/$1_b.jpg; sh $R size 1280,720 >/dev/null; sh $R eval 'window.dispatchEvent(new Event("resize"));STEP(1,.02);0'>/dev/null; fi
