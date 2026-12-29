#!/bin/sh
# t33: a long building session by mouse, then the page really loaded again and Play pressed. After init.sh; about a minute
cd "$(dirname "$0")/../.."
R="sh tools/items/r.sh"
P="(()=>{const b=[...document.querySelectorAll('#title button')].find(x=>/^\\s*(Play|Continue)/.test(x.textContent));b.click();const r0=renderer.render;renderer.render=(s,c)=>{if(s===scene)scene.updateMatrixWorld();};let n=0;try{while(intro&&n<3000){STEP(1);n++;}}finally{renderer.render=r0;}/* the landing goes by the clock: skipped, as Esc does */if(intro)endIntro();return 'on foot '+!!fp+' '+here()})()"
$R file tools/belts/t33-session.js | grep -v "^ok"
$R again >/dev/null; $R eval "$P"; $R file tools/belts/t33b-after.js
