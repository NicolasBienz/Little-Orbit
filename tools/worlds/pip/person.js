/* a person on Pip's planet: looks at what the game shows (goal, marks, tips, gauges), thinks for a moment, misses now and then. It asks for real presses (play.py makes them); looking round is a mousemove. */
(()=>{const M=window.MAN={t:0,out:[],due:[],log:[],inc:[],w:0,lr:1,lh:0,lcr:state.credits||0,keys:{},btn:0,idle:0,n:{},last:null,list:0,talk:-999,seed:11,ev:[]};
let s=11;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},gau=()=>(rnd()+rnd()+rnd()-1.5)*1.15;M.rnd=rnd;
const L=x=>{M.ev.push(`${(M.t/60).toFixed(1)}m ${x}`);};M.L=L;
const at=(d,a)=>M.due.push({t:M.t+d,a});
const key=(k,on)=>{if(!!M.keys[k]===!!on)return;M.keys[k]=on;M.out.push(on?['kd',k]:['ku',k]);};
const tap=(k,d=.12)=>{at(d,['tap',k]);M.busy=M.t+d+.12;};
const click=(r,d=.10)=>{at(d+.05*rnd(),[r?'right':'left']);M.busy=M.t+d+.10;};
const hold=on=>{if(!!M.btn===!!on)return;M.btn=on;at(.06+.05*rnd(),[on?'bd':'bu']);};
const look=(dx,dy)=>{const e=new MouseEvent('mousemove',{movementX:dx,movementY:dy,bubbles:true});canvas.dispatchEvent(e);};
const aim=(d,dt)=>{const v=d.clone().addScaledVector(fp.p,-d.dot(fp.p));if(v.lengthSq()<1e-9)return 0;v.normalize();const a=Math.atan2(new THREE.Vector3().crossVectors(fp.f,v).dot(fp.p),fp.f.dot(v));look(-Math.max(-3.5,Math.min(3.5,a*6))*dt/(.0025*SET.sens/100),0);return a;};
/* walk there: turn, go, round what's in the way */
M.walk=(d,dt,stop=1.0,run)=>{if(M.way){if(M.t>M.way.t||fp.p.angleTo(M.way.d)*12<1.2)M.way=null;else if(!M.in){M.in=1;const r=M.walk(M.way.d,dt,1,1);M.in=0;return false;}}const D=fp.p.angleTo(d)*12;if(D<stop){key('w',0);key('Shift',0);key('a',0);key('d',0);return aim(d,dt)*0+(Math.abs(aim(d,0))<.35);}
 const a=aim(d,dt);key('w',Math.abs(a)<.7);key('Shift',!!run&&Math.abs(a)<.5&&D>2.5);const lp=M.lp||(M.lp=fp.p.clone());const v=lp.angleTo(fp.p)*12;lp.copy(fp.p);if(M.keys.w){M.st=v<.5*dt?(M.st||0)+dt:Math.max(0,(M.st||0)-dt*2);}if(M.st>.35&&!(M.side>M.t)){M.side=M.t+.9+.8*rnd();M.sk=rnd()<.5?'a':'d';M.st=0;M.stuck=(M.stuck||0)+1;if(M.stuck%4===3)tap('Space',.02);if(M.stuck%4===1&&/open/i.test($('bpTip')?.textContent||''))click(1,.05);if(M.stuck>7){M.stuck=0;const g=M.rnd()*360;M.way={d:pipDir(20+60*M.rnd(),g),t:M.t+9};}}key('a',M.side>M.t&&M.sk==='a');key('d',M.side>M.t&&M.sk==='d');return false;};
const stop=()=>{for(const k of['w','Shift','a','d'])key(k,0);};
const near=(L,f)=>L.filter(f).sort((a,b)=>fp.p.angleTo(a.d)-fp.p.angleTo(b.d))[0];
/* ---- each job, by what is seen on the screen ---- */
const once=(k,g=.35)=>{M.w1=M.w1||{};if(M.w1[k]>M.t)return false;M.w1[k]=M.t+g;return true;};
const P={water(J,dt){if(J.can<=0){if(M.walk(PIP_WELL(),dt,1.6,1)&&J.well&&once('r',.7))click(1);return;}const q=J.pour||near(J.L,q=>!q.done);if(!q)return;if(J.pour){if(!M.go2)M.go2=.76+.055*gau();if(J.pour.w/1.15>M.go2){hold(0);M.go2=0;}stop();return;}if(M.walk(q.d,dt,.95,1)&&J.aim)hold(1);},
 weed(J,dt){const q=J.grab||near(J.L,q=>!q.done&&!q.hide);if(!q)return;if(J.grab){stop();if(M.wv==null)M.wv=.03+.03*gau();if(J.v>=J.lo+.02+M.wv&&J.v<=J.hi&&once('l',.6)){click(0,.05);M.wv=null;}return;}if(M.walk(q.d,dt,.95,1)&&J.aim&&once('l',.6))click(0,.12);},
 eggs(J,dt){const q=J.ord?J.nx():near(J.L,q=>!q.done);if(!q)return;if(M.walk(q.d,dt,1.0,0)&&J.aim&&J.aim.up<=0&&once('l',.6))click(0,.2);},
 turkey(J,dt){const q=J.q,D=M.walk(q.d,dt,.8,1);if(J.aim&&(q.puff>0||q.st<.2||D)&&once('l',.7))click(0,.08);},
 milk(J,dt){for(const n of J.N)if(!n.hu&&J.t>=n.t-.13){n.hu=1;if(rnd()>.04)at(Math.max(0,.13+.055*gau()),[n.row?'right':'left']);}},
 brush(J,dt){const q=J.M.filter(q=>q.k>0&&!(J.tk.on>0&&Math.abs(q.u-J.tk.u)<.22))[0];if(!q)return;const u=q.u+.10*Math.sin(J.t*15),v=q.v+.05*Math.cos(J.t*11);look(Math.max(-1.6*dt,Math.min(1.6*dt,(u-J.u)))/1.6*900,Math.max(-1.6*dt,Math.min(1.6*dt,(J.v-v)))/1.6*900);},
 hay(J,dt){const b=J.b;if(!b||b.st){M.hx=.055+.05*gau();return;}const p=J.S.filter(q=>!q.fall).at(-1),px=p?p.x:0;if(Math.abs(b.x-px)<Math.abs(M.hx??.05)+.03&&once('l',.8))click(0,.03);},
 fence(J,dt){if(!J.cur){const q=near(J.L,q=>!q.done);if(!q)return;if(M.walk(q.d,dt,.95,1)&&J.aim&&once('l',.6))click(0);}else{stop();if(J.v>J.lo+.03&&J.v<J.hi-.02&&once('l',.45))click(0,.04);}},
 whistle(J,dt){if(J.st==='you'&&once('w',.42)){const r=rnd()<.05?1-J.seq[J.i]:J.seq[J.i];click(r===1,.1);}},
 honey(J,dt){if(J.an>.45&&J.sm<=0&&J.smk>0&&!M.btn){if(once('r',.8))click(1);}hold(J.an<.8&&(M.btn||J.an<.4));},
 fish(J,dt){const S=J.st;if(S==='idle'){if(once('l',1))click(0,.3);}else if(S==='pow'){if(J.pw>.66&&once('l',1))click(0,.04);}else if(S==='bite'){if(once('l',.9))click(0,.22);}else if(S==='reel')hold(J.nx+J.nv*.12<J.z);if(S!=='reel'&&M.btn)hold(0);},
 storm(J,dt){if(J.c>=5||!J.L.some(q=>!q.done)){M.walk(J.dr,dt,.7,1);return;}const q=near(J.L,q=>!q.done);if(M.walk(q.d,dt,.95,1)&&J.aim&&once('l',.5))click(0);},
 turnip(J,dt){if(J.v>.72&&J.v<.86&&once('l',.5))click(0,.03);},
 raise(J,dt){if(!J.turn&&J.sw<=.3&&J.v>.60&&J.v<.78&&once('l',.4))click(0,.03);},
 pump(J,dt){hold(!(J.bu>0)&&J.x<(M.btn?.84+.03*gau():.70));},pies(J,dt){if(J.hic>0&&J.hic<.95)return;if(once('p',.17+.03*rnd()))click(J.last===0,.02);},show(J,dt){if(J.st==='me'&&once('s',.5))click(rnd()<.03?!J.q[J.i]:!!J.q[J.i],.08);}};
const vis=i=>{const e=$(i);return e&&!e.hidden;};
/* a panel's button by its data-f */
const pan=f=>{const b=[...document.querySelectorAll('#pwPan [data-f]')].find(b=>b.dataset.f.startsWith(f)&&!b.disabled);if(!b)return false;M.out.push(['css',`#pwPan [data-f="${b.dataset.f}"]`]);return true;};
function panel(){if(!once('pan',1.3))return;const tab=$('pwPan').querySelector('[aria-selected=true]')?.dataset.f,B=PIP.S().k.b;M.pt=(M.pt||0)+1;
 if(tab!=='pw-tab:contracts'&&!M.seenC&&PW.rank('pip')>1){pan('pw-tab:contracts');return;}
 if(tab==='pw-tab:contracts'){M.seenC=1;const h=B.got.find(c=>c.need&&Object.keys(c.need).every(k=>(profile.res[k]||0)>=c.need[k]));if(h){pan('pw-in:'+h.id);L('hands in '+h.t);return;}
  if(B.got.length<3){const c=B.off.find(c=>c.key||c.need&&Object.keys(c.need).every(k=>(profile.res[k]||0)>=c.need[k]));if(c&&pan('pw-take:'+c.id)){L('takes '+c.t+' '+JSON.stringify(c.pay));return;}}if(!M.seenP){M.seenP=1;pan('pw-tab:plans');return;}}
 if(tab==='pw-tab:plans'&&M.t-(M.pl||-99)>5){M.pl=M.t;if(pan('plan:')){L('gives for a plan');return;}}
 M.seenC=0;M.seenP=0;pan('pw-x');M.list=M.t+(window.LISTW||240);L('closes the list');}
function talk(){if(!dlg)return;const txt=dlg.lines?.[dlg.i]||'';if(M.dl!==txt){M.dl=txt;M.du=M.t+.7+txt.length/22;L('“'+txt+'”');}if(M.t<M.du)return;M.du=M.t+.9;const A=dlg.ans&&dlg.i===dlg.lines.length-1?dlg.ans:null;
 if(A){let i=A.findIndex(a=>/something|present/i.test(a[0])&&!M.gave);if(i>=0)M.gave=1;if(i<0)i=A.findIndex(a=>/got the seed|festival|soup/i.test(a[0])||/teach/i.test(a[0])&&!(M.tg>M.t)&&(M.tg=M.t+900));if(i<0)i=A.findIndex(a=>/start|work/i.test(a[0]));if(i<0)i=rnd()*A.length|0;L('→ '+A[i][0]);M.out.push(M.mouseA?['css',`#dlgCh [data-b="${i}"]`]:['tap',String(i+1)]);M.mouseA=!M.mouseA;}else click(M.rc=!M.rc,.05);}
function free(dt){if(M.t<(M.think||0)){stop();return;}const S=PIP.S(),me=fp.p;
 const tp=PIPY.P&&PIPY.act!=='sleep'&&PIPY.P.g.visible;
 /* he comes running the first time */if(!S.met&&tp){if(M.walk(PIPY.d,dt,1.5,1)&&once('t',1))click(1);return;}
 if(tp&&(pipHearts()>(S.ht||0)||M.t-M.talk>300)&&me.angleTo(PIPY.d)*12<40){if(M.walk(PIPY.d,dt,1.5,1)&&once('t',1)){click(1);M.talk=M.t;M.gave=0;}return;}
 if(M.t>M.list&&PW.rank('pip')>1||S.wk){if(S.wk){const p=PIP_JOB.raise.at();if(p){if(M.walk(p,dt,1.0,1)&&once('t',1))click(1);return;}}const p=pipP('yard',-1.7,3.0);if(M.walk(p,dt,1.1,1)&&once('t',1))click(1);return;}
 const O=pipOpenJobs().filter(id=>PIP_JOB[id].at());if(!O.length){stop();if(once('none',20))L('nothing to do');M.idle+=dt;return;}
 if(!O.includes(M.goal)||!M.goal){/* what the goal box says first, then what he did least */const G=($('pwHud')?.textContent||'');const pick=/beds/.test(G)?'water':/eggs/.test(G)?'eggs':/lake/.test(G)?'fish':/turnip/.test(G)&&O.includes('turnip')?'turnip':null;M.goal=O.includes(PIP.want)?PIP.want:O.includes(pick)?pick:O.map(id=>[(M.n[id]||0)*6+me.angleTo(PIP_JOB[id].at())*3+rnd()*4,id]).sort((a,b)=>a[0]-b[0])[0][1];M.g0=M.t;}
 if(M.walk(PIP_JOB[M.goal].at(),dt,1.0,1)&&once('t',1.2))click(1);if(M.t-M.g0>70){{const y=pipXZ('yard',me),b=pipXZ('barn',me);L('CAN\'T GET TO '+M.goal+' yard '+y.map(v=>v.toFixed(1))+' barn '+b.map(v=>v.toFixed(1))+' y '+(fp.y||0).toFixed(2)+' deep '+fpBlocked(me,groundH(me)).toFixed(2));M.out.push(['pic']);}M.n[M.goal]=(M.n[M.goal]||0)+3;M.goal=null;M.g0=M.t;}}
function mind(dt){if(M.busy>M.t&&!PIPJ.on)return;if(CIN.on){stop();if(!M.film){M.film=1;L('a film');}return;}M.film=0;const J=PIPJ.on;if(dlg){stop();hold(0);talk();return;}const nb=[...document.querySelectorAll('button')].find(b=>/^(Not now|Close)$/.test(b.textContent.trim())&&b.offsetParent&&!b.closest('#pwPan,#pwPick,#dlg'));if(nb){stop();if(once('nn',1.5)){nb.id=nb.id||'manNo';L('closes a panel: '+(nb.closest('[id]:not(button)')||{}).id);M.out.push(['css','#'+nb.id]);}return;}
 if(vis('pwPick')){stop();if(once('pk',2.2)){L('gives a present');M.out.push(['tap','1']);}return;}if(vis('pwPan')){stop();panel();return;}
 if(J){if(M.job!==J){M.job=J;M.j0=M.t;L('starts '+J.id);M.go2=0;M.wv=null;M.c0=state.credits||0;stop();M.rd=M.t+.9;}if(M.t<M.rd)return;(P[J.id]||(()=>{}))(J,dt);return;}
 if(M.job){const q=M.job;M.job=null;hold(0);stop();M.goal=null;M.n[q.id]=(M.n[q.id]||0)+1;L(`done ${q.id} ${pipStar(q)}* in ${(M.t-M.j0).toFixed(0)}s ₵${(state.credits||0)-M.c0}`);M.think=M.t+2.2+rnd()*2;}
 free(dt);}
/* go on until something has to be pressed */
{const t0=toast;toast=function(s,g,h){L('toast: '+String(s).replace(/<[^>]*>/g,''));return t0(s,g,h);};const c0=PW.card;PW.card=o=>{L('CARD '+[o.t,o.n,...(o.gets||[])].join(' · '));return c0(o);};}
window.MANGO=(frames=300,dt=1/30)=>{const r=renderer.render;renderer.render=()=>{};M.out=[];try{for(let i=0;i<frames&&!M.out.length;i++){STEP(1,dt);M.t+=dt;if(!fp){M.out.push(['stop','no fp']);break;}mind(dt);for(let k=0;k<M.due.length;)if(M.due[k].t<=M.t){M.out.push(M.due[k].a);M.due.splice(k,1);}else k++;
 const R=PW.rank('pip'),H=pipHearts();if(R!==M.lr){M.lr=R;L(`### RANK ${R} ₵${state.credits}`);}if(H!==M.lh){M.lh=H;L(`### HEARTS ${H}`);}if(M.t>M.w){M.w=M.t+60;const c=state.credits||0;M.inc.push(c-M.lcr);M.lcr=c;const g=document.querySelector('#pwHud');if(g&&g.textContent!==M.gt){M.gt=g.textContent;L('GOAL '+M.gt);}}}}finally{renderer.render=r;}
 const E=M.ev;M.ev=[];return JSON.stringify({t:+M.t.toFixed(1),o:M.out,e:E});};return'a person';})()
