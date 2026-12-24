#!/bin/sh
# t22: a big running factory, the page really loaded again (/again of the test browser), Play pressed, and everything counted: twice, the second time reloaded while the title still shows
cd "$(dirname "$0")/../.."
R="sh tools/items/r.sh"
P="(()=>{const b=[...document.querySelectorAll('#title button')].find(x=>/^\\s*(Play|Continue)/.test(x.textContent));b.click();const r0=renderer.render;renderer.render=(s,c)=>{if(s===scene)scene.updateMatrixWorld();};let n=0;try{while(intro&&n<3000){STEP(1);n++;}}finally{renderer.render=r0;}return 'Play took '+(n*.05).toFixed(0)+' s, on foot '+!!fp})()"
$R file tools/belts/re1.js
$R again; $R file tools/belts/led.js >/dev/null
$R file tools/belts/re2.js
$R file tools/belts/re1b.js >/dev/null
$R again; $R again; $R file tools/belts/led.js >/dev/null; $R eval "SOLD_.n={}" >/dev/null; $R eval "$P"
$R eval "window.RE_RAN=1"
$R file tools/belts/re2.js
$R errs | grep -v 404
