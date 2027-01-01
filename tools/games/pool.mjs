/* node tools/games/pool.mjs: a break, spin, and whole games of the computer against itself: wins, shots, pots and fouls by level */
import fs from 'fs';globalThis.GAM={gauss(){let s=0;for(let i=0;i<6;i++)s+=Math.random();return(s-3)*1.414}};
const POOL=new Function('GAM',fs.readFileSync(new URL('../../src',import.meta.url).pathname+'/js/13zy-game-2pool0.js','utf8')+';return POOL')(GAM);
// break
let g=POOL.fresh(),s=POOL.load(g.b);POOL.hit(s,1,0.003,5.2,0,0);let t0=Date.now(),r=POOL.run(s);console.log('break',r.pots,r.rail,r.t.toFixed(1)+'s',Date.now()-t0,'ms');
// one ball rolling
for(const sy of[0,.4,-.4]){const b=Array(16).fill(0);b[0]=[-50000,0];b[1]=[0,0];const s=POOL.load(b);POOL.hit(s,1,0,1.5,0,sy);POOL.run(s);console.log('spin',sy,'cue ends',s.x[0].toFixed(2),'ball',s.x[1].toFixed(2));}
{const b=Array(16).fill(0);b[0]=[0,0];for(const sx of[0,.5]){const s=POOL.load(b);POOL.hit(s,0.3,1,1.5,sx,0);let k=0;while(POOL.step(s)&&s.vz[0]>0);console.log('side',sx,(s.vx[0]/s.vz[0]).toFixed(2));}}
for(const lvs of[[0,0],[1,1],[2,2],[0,1],[1,2]]){let wins=[0,0],sh=0,fo=0,po=0,mx=0,G=12;for(let q=0;q<G;q++){const g=POOL.fresh();let n=0;while(g.done<0&&n++<200){if(g.hand){g.hand=0;}const lv=lvs[g.turn],it=POOL.plan(g,lv,true);let v,t=Date.now();while(!(v=it.next()).done){}mx=Math.max(mx,Date.now()-t);const e=POOL.err(v.value,lv),b0=g.b,s=POOL.load(b0);POOL.hit(s,e.dx,e.dz,e.v,0,e.sy||0);const r=POOL.run(s);g.b=POOL.save(s);const o=POOL.rule(g,r,true,b0);sh++;fo+=o.foul;po+=r.pots.filter(x=>x).length;}if(g.done>=0)wins[g.done]++;}console.log(lvs,'wins',wins,'shots/game',sh/G,'pots/shot',(po/sh).toFixed(2),'foul',(fo/sh).toFixed(2),'plan max',mx,'ms');}
