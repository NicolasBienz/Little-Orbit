#!/bin/sh
# the big machines (13zx-machines, 13zw-parts) all running, the page really loaded again, Play pressed, everything counted. After init.sh; about half a minute
cd "$(dirname "$0")/../.."
R="sh tools/items/r.sh"
P="(()=>{const b=[...document.querySelectorAll('#title button')].find(x=>/^\\s*(Play|Continue)/.test(x.textContent));b.click();const r0=renderer.render;renderer.render=(s,c)=>{if(s===scene)scene.updateMatrixWorld();};let n=0;try{while(intro&&n<3000){STEP(1);n++;}}finally{renderer.render=r0;}return 'Play took '+(n*.05).toFixed(0)+' s, on foot '+!!fp})()"
$R file tools/belts/led.js >/dev/null
$R file tools/belts/re3a.js
$R again; $R file tools/belts/led.js >/dev/null; $R eval "$P"
$R file tools/belts/re3b.js
$R errs | grep -v 404
