/* ---------- the Maze, worked out on the way there ----------
   Where its walls stand, the blocks you see near by and the Red Monster's floating hands used to be worked out in the first frames after the landing (300 ms and more, all at once). They are generators now (mzWallPlan 13h, mzxLay 13zx-maze,
   bhLayPlan 13i2): mzReady(st) does a few milliseconds of them a frame, from bossWork (13i), before the take-off and while you land, and from zxJobTick (13zx-sparta) in flight. MZRDY holds what's ready, for that one maze (st); who needs something that isn't takes mzAll(generator): all at once.
   They only read the maze and the shape of his head. Three things they ask for belong to the world you're on, so every slice borrows them: R (still the old planet's in flight), MZ.boss (how tall a wall is) and BOSS.eyes. */
var MZRDY={st:null,g:null,walls:null,lay:null,on:false};
function mzAll(g){for(;;){const r=g.next();if(r.done)return r.value;}}
function*mzReadyAll(st){const Q=MZRDY,C=mzCarve(st);yield C;Q.walls=yield*mzWallPlan(st,C);Q.lay=yield*mzxLay(st,C);if(st.mzBoss&&!st.bossWon){const best=yield*bhLayPlan(st);BHST.lay={st,best};}}
function mzReady(st,ms=4){const Q=MZRDY;if(!st||!st.maze||st.mazeSeed==null||MZ.on&&!flight)return true;if(st.mzBoss&&!BOSS.tpl)return false;if(Q.st!==st){Object.assign(Q,{st,g:mzReadyAll(st),walls:null,lay:null,C:null});BHST.lay=null;}if(!Q.g)return true;
  const r0=R,b0=MZ.boss,e0=BOSS.eyes,h0=BOSS.hands,t=performance.now();try{R=st.size/2;BOSS.eyes=st.mzBoss?bossEyeSpots(BOSS.tpl):e0;do{MZ.boss=Q.C?Q.C.boss:b0;const r=Q.g.next();if(r.value&&r.value.open)Q.C=r.value;if(r.done)Q.g=null;}while(Q.g&&performance.now()-t<ms);}
  catch(e){console.error('maze ready',e);Q.g=null;}finally{R=r0;MZ.boss=b0;BOSS.eyes=e0;BOSS.hands=h0;}return!Q.g;}
