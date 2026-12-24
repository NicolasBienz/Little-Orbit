#!/bin/sh
# crgo.sh port : that browser (a DEV=0 build at the title) starts Creative like a player, with the virtual clock
cd /home/user/Little-Orbit; export UP_PORT=$1; for f in tools/headless/vclock.js tools/headless/plock.js; do timeout 30 sh tools/items/r.sh file $f | tail -c 40; done
timeout 60 sh tools/items/r.sh eval '(()=>{const r=renderer.render;renderer.render=()=>{};let o="";try{$("tiCre").click();for(let i=0;i<40;i++)STEP(1,.05);o="cre "+CREATIVE+" intro "+!!intro+" fp "+!!fp+" "+state.name;}catch(e){o=e.stack;}renderer.render=r;return o;})()'
