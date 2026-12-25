/* the eyes and legs of the player in play.py: PMW(what, secs) lets the game run until something has to be pressed. what: {} wait | {d:'js for a direction', stop:m} walk there and look at it | {talk:1} read what's said */
(()=>{const M=window.MAN={t:0,keys:{},ev:[],idle:0,inc:[],lcr:state.credits||0,w:60,lr:1,st:0,shut:0};let s=7;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};M.rnd=rnd;
const L=x=>M.ev.push(`${(M.t/60).toFixed(1).padStart(5)}m ${x}`);M.L=L;
{const t0=toast;toast=function(q,...a){L('toast: '+String(q).replace(/<[^>]*>/g,''));return t0(q,...a);};const c0=PW.card;PW.card=o=>{L('CARD '+[o.t,o.n,...(o.gets||[])].join(' · '));return c0(o);};}
const look=(dx,dy)=>canvas.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy,bubbles:true}));
const v=new THREE.Vector3(),u=new THREE.Vector3(),w=new THREE.Vector3();
const aim=(d,dt)=>{v.copy(d).addScaledVector(fp.p,-d.dot(fp.p));if(v.lengthSq()<1e-9)return 0;v.normalize();const a=Math.atan2(u.crossVectors(fp.f,v).dot(fp.p),fp.f.dot(v));if(dt)look(-Math.max(-3.5,Math.min(3.5,a*6))*dt/(.0025*SET.sens/100),0);return a;};
/* up and down: to the thing's middle, a metre up */
const tilt=(d,dt)=>{camera.getWorldDirection(u);v.copy(d).multiplyScalar(R+mecH(d)+1).sub(camera.position).normalize();const a=Math.asin(Math.max(-1,Math.min(1,v.dot(fp.p))))-Math.asin(Math.max(-1,Math.min(1,u.dot(fp.p))));look(0,-Math.max(-2.5,Math.min(2.5,a*5))*dt/(.0025*SET.sens/100));return a;};
window.PMW=(o,secs,dt=.05)=>{const T=M.t+secs,out=[],key=(k,on)=>{if(!!M.keys[k]===!!on)return;M.keys[k]=on;out.push([on?'kd':'ku',k]);},stop=()=>{for(const k of['w','Shift','a','d'])key(k,0);},f=o.d?eval('()=>('+o.d+')'):null,r0=renderer.render;renderer.render=()=>{};let done='';
 try{while(!out.length&&!done){if(M.t>=T){done='time';stop();break;}STEP(1,dt);if(!fp){beltLast=performance.now()-50;beltLoop();}M.t+=dt;if(M.t>=M.w){M.w+=60;M.inc.push(Math.round(state.credits-M.lcr));M.lcr=state.credits;}
   const r=PW.rank('mecharis');if(r!==M.lr){M.lr=r;L(`### RANK ${r} ₵${Math.round(state.credits)}`);}const g=(fp?$('pwHud')?.textContent:$('mcfGoal')?.textContent)||'';if(g&&g.split('·')[0]!==M.gt){M.gt=g.split('·')[0];L('SEES '+g.slice(0,120));}
   if(CIN.on){stop();if(!M.film)L('a film');M.film=1;continue;}if(M.film){M.film=0;L('film over');}
   if(dlg&&!o.talk){stop();done='talk';break;}if(!f)continue;if(!fp){done='no fp';break;}
   const d=f();if(!d){done='gone';stop();break;}const n=d.clone().normalize(),D=fp.p.angleTo(n)*R;if(D<(o.stop||2)){stop();if(out.length)break;const a=aim(n,dt),b=o.flat?0:tilt(n,dt);if(Math.abs(a)<.12&&Math.abs(b)<.2)done='there';M.hd=(M.hd||0)+dt;if(M.hd>4)done='there?';continue;}M.hd=0;
   const goal=M.way&&M.t<M.way.t?M.way.d:n,a=aim(goal,dt);const lp=M.lp||(M.lp=fp.p.clone()),mv=lp.angleTo(fp.p)*R;lp.copy(fp.p);if(M.keys.w)M.st=mv<.8*dt?M.st+dt:Math.max(0,M.st-dt);if(M.st>.5){M.st=0;M.nst=(M.nst||0)+1;M.side=M.t+.8+rnd();M.sk=rnd()<.5?'a':'d';if(M.nst%5===0){L('stuck, goes round');const q=fp.p.clone().addScaledVector(u.crossVectors(fp.p,fp.f).normalize(),(rnd()<.5?1:-1)*9/R).normalize();M.way={d:q,t:M.t+3};}}
   key('w',Math.abs(a)<.8);key('Shift',Math.abs(a)<.5&&D>6);key('a',M.side>M.t&&M.sk==='a');key('d',M.side>M.t&&M.sk==='d');}}finally{renderer.render=r0;}
 const E=M.ev;M.ev=[];const rc=PW.reach&&fp?PW.reach():null;return JSON.stringify({t:M.t,o:out,done,e:E,tip:rc?[rc.t,rc.a].map(x=>typeof x==='function'?x():x).join(' | '):''});};return'player';})()
