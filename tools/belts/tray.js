/* the build menu's own loop doesn't run in the test browser: 60 pictures of it, then what the screen says */
(()=>{const n0=performance.now.bind(performance);let t=n0();performance.now=()=>t;try{for(let i=0;i<60;i++){t+=45;beltLoop();}}finally{performance.now=n0;}STEP(3);return'HINT '+HINT()+' | TOASTS '+TL.splice(0).join(' ~ ');})()
