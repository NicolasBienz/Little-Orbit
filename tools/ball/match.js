/* a whole match through the game's own loop, replays and all: longestStop = how long nobody may play after a basket; ph must be end */
(()=>{const H=BPL.on;H.repIn=0;H.rep=null;const M=BPL.match(H,{n:1,to:11,lv:1}),o=[];let last='',T0=0,long=0,reps=0,wasR=0;const t0=performance.now();let n=0;
H.me.brain=BPL.brain;H.me.skill=1;H.me.fool=1;H.me.grab=.7;H.me.swat=.7;H.me.th=.2;H.input=()=>{};
while(performance.now()-t0<45000&&n<9000&&M.ph!=='end'){NODRAW(10,.03);n+=10;const t=n*.03;if(H.rep&&!wasR)reps++;wasR=!!H.rep;if(M.ph!==last){last=M.ph;T0=t;}if(M.ph==='dead'||M.ph==='set')long=Math.max(long,t-T0);if(BPL.on!==H)break;}
return JSON.stringify({secs:n*.03,pts:M.pts,ph:M.ph,reps,longestStop:+long.toFixed(1),same:BPL.on===H});})()
