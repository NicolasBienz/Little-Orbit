/* Does everything worn on Little still draw? His clothes, armour and gear bend with him (LITTLE_UNI, LITTLE_GLSL): after a change of 12s one missing function made all of it invisible, with only a console error.
   r.sh file tools/items/little.js ; r.sh file tools/items/wear.js ; r.sh eval 'WEAR()'   (twice: the first call only sends for the files)   -> 'ok ...' or 'BAD [...]', what was wrong in an earlier call counts too.   gate.sh runs it. Tried on a build from before 30 Dec (490fd89, armour invisible): BAD both times */
(()=>{window.__e=window.__e||[];if(!window.__ce){window.__ce=console.error;console.error=(...a)=>{__e.push(a.map(String).join(' ').slice(0,300));__ce(...a);};}
const dive=T=>{const s={armor:null,dive:{slots:{body:'dvsuit',feet:'dvflippers',back:'dvtank2'},col:{}},speed:0};ogDress(T,s);T.ogDt=.05;for(let i=0;i<6;i++)ogWornTick(T,s);};
/* what went wrong stays on the list: a broken shader complains only the first time it is made */
window.WEAR=()=>{const A=Object.keys(ARMORS);
 LTL([...A.map(armor=>({leye:'white',pupil:'heart',fn:T=>armorTick(T,{armor})})),{fn:dive}],{y:.7,f:30,dist:3.6,gap:.85,w:1000,h:240});
 const E=[...new Set(__e)].filter(x=>!/404/.test(x));return(E.length?'BAD ':'ok  ')+'worn '+[...A,'diving gear'].join(' ')+(E.length?' '+JSON.stringify(E.slice(0,3)):'');};return 'WEAR ready';})()
