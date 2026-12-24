#!/bin/sh
# crgo2.sh port : Creative started like a player, with the real clock (work sliced by time stays sliced), until he stands outside
cd /home/user/Little-Orbit; export UP_PORT=$1; curl -s -m 110 -X POST --data '1280,720' localhost:$1/reload; echo; timeout 30 sh tools/items/r.sh file tools/headless/plock.js | tail -c 40
timeout 60 sh tools/items/r.sh eval '(()=>{const r=renderer.render;renderer.render=()=>{};let o="";try{$("tiCre").click();for(let i=0;i<40;i++)STEP(1,.05);o="cre "+CREATIVE+" intro "+!!intro+" fp "+!!fp+" "+state.name;}catch(e){o=e.stack;}renderer.render=r;return o;})()'
timeout 60 sh tools/items/r.sh eval "(()=>{const r=renderer.render;renderer.render=()=>{};let o='',n=0;const t0=performance.now();try{while(!(fp&&!intro)&&n<2500&&performance.now()-t0<45000){STEP(1,.05);n++;}o=n+' frames: intro '+!!intro+' fp '+!!fp+' dive '+!!(fp&&fp.dive)+' class '+document.body.className;}catch(e){o=e.stack;}renderer.render=r;return o;})()"
