/* ---------- basketball: games with and against others ----------
   G while playing: BPL.menu(H): 1 v 1, 2 v 2, 3 v 3, how long, how hard. BPL.match(H,{n,to,lv,full}) starts one, M = H.match = W.m is the game:
     half a court (or any hoop): to 11 or 21, a basket counts 1, from behind the bow 2; whoever wins the ball off the others first takes it back behind the bow (M.clr).
     a whole court: 2, 4 or 6 minutes, 2 and 3 points; a tie goes on for a minute.
     24 seconds for a shot, the ball or its holder over the line: the others' ball.
   M.ph: set (everybody runs to his place, the one with the ball gets it) → live → dead (after a basket: cheering, a dunk shown again slowly) → set … → end.
   The others are the players of the Corner Store's city (NPL.LOOK) in the two teams' clothes. brain(A,dt) fills A.want like the keys do for the player, and uses the same BPL.shoot/move/pass/steal; LV says how good they are.
   Replays: every frame's bodies are kept as numbers for 3 s (rec), H.rep plays them back.
   With a friend (13zy-co-ball): q.fr = {id, team} … his body comes from his messages (A.net). */
cues({ballWhistle:'gd-whistle .26 r1.25 d.5',ballHorn:'bol-horn .30 d1.2',ballWon:'celebration-applause-small .5 + sting-playful-long .5',ballCheck:'kn-impact-soft-medium-000 .2 r1.2 d.14'});
{const{ss,cl,mx,nrm}=BALP,PI=Math.PI,hyp=Math.hypot,rnd=Math.random,V=()=>new THREE.Vector3(),_a=V(),_b=V(),_c=V(),g4=()=>{let s=0;for(let i=0;i<4;i++)s+=rnd();return s-2;};
/*          speed   fooled  steals  blocks  thinks  off the moment  my green  */
const LV=[{n:'Easy',sp:.86,fool:1.5,grab:.35,swat:.35,re:.50,sg:.115,ease:1.35,gap:1.25,st:.18},{n:'Normal',sp:.95,fool:1,grab:.7,swat:.7,re:.32,sg:.066,ease:1,gap:.98,st:.45},{n:'Hard',sp:1.01,fool:.55,grab:1.1,swat:1,re:.20,sg:.040,ease:.86,gap:.82,st:.85}];BPL.LV=LV;
const KIT=[['#2f6fd8','#fff7e4','#14112b'],['#e2632f','#fff7e4','#14112b']];BPL.KIT=KIT;
const BAR=new Map();/* bodies are kept for the next game */
const body=(id,team)=>{const k=id+team;let q=BAR.get(k);if(q&&q.length)return q.pop();const C0=TOON.cfg,L=(NPL.LOOK||{})[id]||{},{sc,ar,ht,wear,...lk}=L,c=KIT[team],w={top:['tank','number',c],bottom:['sportshorts','basket',c],shoes:['sneaker','basket',[c[1],c[0],c[2],'#f2c14a']]};let t=null;TOON.cfg={...C0,...lk,model:'little',top:'none',hat:'none',armor:null,wear:w};try{t=newToon();}finally{TOON.cfg=C0;}t.own=false;t.wear=w;const g=new THREE.Group();g.add(t.root);g.traverse(o=>{if(o.isMesh)o.raycast=()=>{};});return{T:t,g,k};};
const giveBack=q=>{scene.remove(q.g);const L=BAR.get(q.k)||[];if(L.length<2&&BAR.size<16){L.push(q);BAR.set(q.k,L);}else q.g.traverse(o=>{if(o.isMesh&&o.geometry&&!o.geometry.userData.shared&&o.geometry.dispose)try{o.geometry.dispose();}catch(e){}});};
BPL.body=body;BPL.giveBack=giveBack;
/* the teams' clothes are cut while he still plays alone: then nobody stands there without */
let cut=0;BPL.warm=()=>{if(!cut)try{cut=CLO.ready({top:['tank','number'],bottom:['sportshorts','basket'],shoes:['sneaker','basket']})?1:0;}catch(e){cut=1;}};
const clock=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};
/* ================= a game ================= */
BPL.match=(H,q)=>{if(H.match)H.match.end();const{W,S,me}=H,n=q.n,full=!!(q.full&&S.hoops.length>1),L=LV[q.lv],h0=S.hoops.length>1&&!full?(hyp(me.x-S.hoops[0].x,me.z-S.hoops[0].z)<hyp(me.x-S.hoops[1].x,me.z-S.hoops[1].z)?S.hoops[0]:S.hoops[1]):S.hoops[0],K=S.K,C=BAL.C;
 const M={q,n,full,ph:'set',t:0,sc:24,clk:full?q.to*60:0,to:q.to,pts:[0,0],pos:rnd()<.5?0:1,clr:true,ease:L.ease,mates:n>1,lv:q.lv,ot:0,hint:'m',L,T:[[],[]]};
 M.hoop=A=>full?S.hoops[A.team]:h0;M.own=A=>full?S.hoops[1-A.team]:h0;/* the one he keeps */
 /* who plays */const st0=()=>({p:0,r:0,a:0,s:0,b:0}),bot=(id,team)=>{const A=W.add(team),b=body(id,team);A.T=b.T;A.g=b.g;A.bd=b;A.id=id;A.nm=NPL.L.find(p=>p.id===id)?.nm||'';scene.add(A.g);A.st=st0();if(q.mir){A.net=1;A.P=mkQ().P;}else{A.skill=L.sp*(team?1:Math.max(.95,1/L.sp*.96));A.fool=L.fool;A.grab=L.grab;A.swat=L.swat;A.keep=q.lv===2?.7:1;A.brain=brain;A.th=rnd()*.3;}M.T[team].push(A);return A;};
 me.team=0;me.st=st0();me.nm='You';M.mir=q.mir;M.h0=h0;M.sn=0;if(q.ros){for(const[id,team,b]of q.ros){if(b){bot(b,team).nid=id;continue;}const A=id===me.nid?me:W.A.find(a=>a.nid===id);if(!A)continue;A.team=team;A.st=st0();M.T[team].push(A);}}else{M.T[0].push(me);const ids=NPL.L.map(p=>p.id).filter(i=>NPL.LOOK[i]);for(let i=ids.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
 for(let i=1;i<2*n;i++)bot(ids[i],i<n?0:1);}const my=M.my=me.team;
 for(const T of M.T)T.forEach((A,i)=>{A.ix=i;});M.all=W.A.filter(A=>M.T[A.team].includes(A));
 /* his place: the top, both wings; the others between them and the basket */
 const at=(h,r,a)=>{let x=h.x+Math.sin(a)*r,z=h.z+h.f*Math.cos(a)*r;if(K){x=cl(x,-K.hw+.5,K.hw-.5);z=cl(z,K.z0+.5,K.z1-.5);}return[x,z];};M.at=at;M.far=(C.r3||5)+.55;
 const places=()=>{for(const t of[0,1]){M.T[t].forEach((A,i)=>{const off=t===M.pos,h=off?M.hoop(A):M.own(A),a=[0,-.95,.95][i];if(full&&M.fresh){/* from their own end */const o=M.own(M.T[M.pos][0]),h2=M.hoop(M.T[M.pos][0]),dz=Math.sign(h2.z-o.z);A.sp=off?[[0,-2.4,2.4][i],o.z+dz*(i?3.4:1.4)]:[[0,-2,2][i],h2.z-dz*(6.2-(i?1:0))];}else A.sp=at(h,off?M.far:M.far-1.35,a);});}};
 M.set=(pos,w)=>{M.sn++;if(w&&BPL.netWord)BPL.netWord(M,pos,w);M.pos=pos;M.ph='set';M.t=0;M.sc=24;M.clr=true;M.fresh=full;places();W.free(_a.set(0,0,0));W.B.shot=null;W.B.pass=null;for(const A of W.A){A.noT=0;A.cd=0;if(A.act&&A.act.k!=='yes'&&A.act.k!=='no'&&!(A.act.k==='dunk'&&A.y>.02))A.act=null;}W.B.stuck=1;W.B.p.set(0,-9,0);if(w)BPL.word(w,0);};
 M.freeze=()=>M.ph!=='live'&&M.ph!=='dead';/* after a basket he may run about */M.canTake=()=>M.ph==='live';
 M.turn=(t,w)=>{if(M.ph!=='live'||M.mir)return;cue('ballWhistle');M.set(t,w);};
 M.pre=dt=>{M.t+=dt;const B=W.B;if(M.ph==='set'){let all=true;for(const A of W.A){if(!A.sp)continue;const dx=A.sp[0]-A.x,dz=A.sp[1]-A.z,d=hyp(dx,dz);if(A.net){if(d>.6)all=false;continue;}A.want.run=d>1.2;A.want.prot=0;A.guardOn=false;const k=d>.14?cl(d/.8,.25,1)/d:0;A.want.x=dx*k;A.want.z=dz*k;if(d>.3)all=false;A.look=null;if(A.y<.01&&M.t>1.1&&d>.25){/* who is still on the way comes along faster */A.x+=dx*Math.min(1,dt*5);A.z+=dz*Math.min(1,dt*5);}}
   if(M.mir)return;if((all&&M.t>.6)||M.t>2.0){const A=M.T[M.pos][0];/* check: the ball is thrown to him */M.ph='live';M.t=0;B.stuck=0;const o=M.T[1-M.pos][0];if(full){const ow=M.own(A);B.p.set(A.x,1.2,A.z+Math.sign(ow.z-A.z)*.5);}else BALP.toS(o,[0,.85,.4],B.p);B.v.set(0,0,0);B.held=null;W.take(A,'catch');cue('ballCheck');for(const a of W.A){a.want.x=a.want.z=0;a.th=.15+rnd()*.3;a.pl=null;}}return;}
  if(M.ph==='live'&&M.mir){M.sc=Math.max(0,M.sc-dt);if(full)M.clk=Math.max(0,M.clk-dt);return;}if(M.ph==='live'){const A=B.held;/* the clocks */if(full){const c0=M.clk;M.clk-=dt;if(Math.ceil(M.clk)<Math.ceil(c0)&&M.clk<5&&M.clk>0)cue('ballCheck');if(M.clk<=0&&!B.shot){fin();return;}}if(!B.shot)M.sc-=dt;if(M.sc<=0){M.turn(1-M.pos,'24 seconds');return;}
   /* over the line */if(K){const p=A?A:B.p,o=A?.08:.14,low=A?A.y<.02:B.p.y<BAL.r+.06;if(low&&(Math.abs(p.x)>K.hw+o||p.z<K.z0-o||p.z>K.z1+o)){const t=A?A.team:(B.last?B.last.team:0);M.turn(1-t,'Out');return;}}else if(hyp(B.p.x-h0.x,B.p.z-h0.z)>9.5){M.turn(1-(B.last?B.last.team:0),'Out');return;}
   if(A&&!full&&!M.clr&&BPL.three(S,A.x,A.z,h0)){M.clr=true;}
   /* nobody gets it: rolled under something */if(!A&&B.still>2.5)M.turn(1-(B.last?B.last.team:0),'Out');}
  else if(M.ph==='dead'){for(const A of W.A){if(A.brain){A.want.x=A.want.z=0;A.guardOn=false;A.man=null;}}if(M.t>(M.wait||1.5)&&!H.rep&&!(H.repIn>0)&&!M.mir)M.set(M.next);}};
 const fin=()=>{if(M.pts[0]===M.pts[1]){M.clk=60;M.ot++;cue('ballHorn');BPL.word('One more minute',0);M.set(rnd()<.5?0:1);return;}M.over();};
 M.over=()=>{M.ph='end';M.t=0;const w=M.pts[my]>M.pts[1-my];cue(full?'ballHorn':'ballWhistle');if(w)cue('ballWon');BPL.word(w?'You win!':'You lose!',w?1:0);const P=BPL.pro();P.w=P.w||[0,0,0];if(w&&(!M.q.ros||M.q.alone))P.w[M.lv]=(P.w[M.lv]||0)+1;saveProfile();for(const A of W.A)if(!A.net&&!(A.y>.02)){A.act={k:(A.team===my)===w?'yes':'no',t:0,both:1,T:1.6};A.want.x=A.want.z=0;}if(M.onOver)M.onOver(w);setTimeout(()=>{if(BPL.on===H&&H.match===M)BPL.menu(H);},1800);};
 M.inWord=(t,p,clean,kind)=>BPL.word(kind?(BPL.DK[kind]||'Dunk!'):t===my?(p===3?(full?'Three!':'Two!'):clean?'Swish!':'Good!'):(p===3&&full?'Three':'Basket'),t===my?1:0);
 M.on=(ev,A,x)=>{if(M.mir&&!['steal','block','ankle','shot'].includes(ev))return;if(ev==='take'){if(M.ph!=='live')return;const t=A.team;if(t!==M.pos){M.pos=t;M.sc=24;M.clr=full||BPL.three(S,A.x,A.z,h0);if(!M.clr&&A===me)BPL.word('Take it back',0);}M.fresh=0;if(M.lastP&&M.lastP.to===A)A.from=M.lastP.f;else A.from=null;M.lastP=null;for(const a of W.A)a.pl=null;}
  else if(ev==='pass')M.lastP={to:x,f:A};
  else if(ev==='reb'){if(M.ph==='live'){A.st.r++;if(A.team===M.pos)M.sc=Math.max(M.sc,14);}}
  else if(ev==='steal'){A.st.s++;if(A===me)BPL.word('Steal!',1);}
  else if(ev==='block'){A.st.b++;if(A===me)BPL.word('Block!',1);M.rim=0;}
  else if(ev==='ankle'){if(A===me)BPL.word('Ankle breaker!',1);}
  else if(ev==='shot'){x.ok=M.ph==='live'&&(full||M.clr);}
  else if(ev==='in'){if(M.ph!=='live')return;const t=full?S.hoops.indexOf(x.H):A.team,p=full?x.pts:x.pts-1;if(x.q&&x.q.ok===false){M.turn(1-A.team,'Take it back first');return;}M.pts[t]+=p;if(A.team===t){A.st.p+=p;if(A.from&&A.from!==A&&x.q.k)A.from.st.a++;}
   const win=!full&&M.pts[t]>=M.to,dk=x.q.k==='dunk';M.inWord(t,x.pts,x.clean,dk?x.q.kind||'two':'');M.lastIn=[t,x.pts,dk?x.q.kind||'two':'',x.clean?1:0];M.next=full?1-t:1-t;
   if(win||full&&M.clk<=0){if(win)M.over();else fin();return;}M.ph='dead';M.t=0;M.wait=dk?1.0:1.35;if(!A.act&&!A.net)A.act={k:'yes',t:0};if(!BPL.netOn&&BPL.repOn(A,dk))H.repIn=dk?.70:.35;}};
 M.pass=A=>{if(A.has){const T=mate(M,W,A,A===me?H:null);if(!T)return true;return BPL.pass(W,A,T);}const h=W.B.held;if(h&&h.team===A.team&&h!==A&&h.brain){if(BPL.pass(W,h,A)){return true;}return false;}return true;};{const p0=M.pass;M.pass=A=>{if(M.mir&&!A.has){BPL.netAsk();return true;}return p0(A);};}
 M.camYaw=(A,ty)=>{const B=W.B,mine=M.pos===my||M.ph!=='live';if(mine)return ty;const h=M.own(A),dx=B.p.x-h.x,dz=B.p.z-h.z;if(hyp(dx,dz)<1.3||B.p.y<0)return H.cam.y??ty;return Math.atan2(dx,dz);};
 M.hup=A=>{const o=W.B.held;return !!(o&&o.act&&['shot','fake','lay'].includes(o.act.k));};
 M.hud=E=>{const c=M.ph==='live'||M.ph==='set'?Math.ceil(M.sc):'',s=[M.pts[0],M.pts[1],full?clock(M.clk):'',c,M.pos,M.clr].join();if(s===M.hs)return;M.hs=s;E.g.innerHTML=`<div class="t ${my?'b':'a'}${M.pos===my?' on':''}"><em>You</em><b>${M.pts[my]}</b></div><div class="c">${full?`<b>${clock(M.clk)}</b>`:`<b>to ${M.to}</b>`}<i class="${M.sc<6?'lo':''}">${c===''?'–':c}</i></div><div class="t ${my?'a':'b'}${M.pos!==my?' on':''}"><b>${M.pts[1-my]}</b><em>Them</em></div>`;};
 M.end=()=>{H.repIn=0;for(const A of W.A.slice())if(A!==me&&!A.keepIn){if(A.bd)giveBack(A.bd);const i=W.A.indexOf(A);if(i>=0)W.A.splice(i,1);if(W.B.held===A){W.B.held=null;}}H.rep=null;W.m=null;H.match=null;me.team=0;const B=W.B;if(B.stuck||B.p.y<0){B.stuck=0;B.p.set(me.x,1,me.z);B.v.set(0,0,0);}B.shot=null;BPL.keysBar();if(BPL.el)BPL.el.g.innerHTML='';BPL.hud(H);};
 H.match=W.m=M;if(M.mir){W.B.shot=W.B.pass=null;}else M.set(M.pos);BPL.keysBar();BPL.hud(H);cue('ballWhistle');if(!M.mir)BPL.word(M.pos===my?'Your ball':'Their ball',0);return M;};
const esc=s=>String(s).replace(/[<>&"]/g,c=>'&#'+c.charCodeAt(0)+';');
/* the best one to throw it to: free, and for the player the one he's pushing towards */
const mate=(M,W,A,H)=>{let b=null,bs=-9;const w=A.want,wl=hyp(w.x,w.z);for(const o of M.T[A.team]){if(o===A||o.act&&o.act.k==='stumble')continue;const d=hyp(o.x-A.x,o.z-A.z),q=W.near(o,a=>a.team!==A.team),fr=q?q[1]:3;/* somebody in the way of the ball? */let ln=2;for(const e of W.A){if(e.team===A.team)continue;const t=cl(((e.x-A.x)*(o.x-A.x)+(e.z-A.z)*(o.z-A.z))/(d*d),0,1),x=hyp(A.x+(o.x-A.x)*t-e.x,A.z+(o.z-A.z)*t-e.z);if(t>.08)ln=Math.min(ln,x);}let s=Math.min(fr,2.5)+Math.min(ln,1)*1.6-(ln<.45?1.6:0)-d*.05;if(H&&wl>.3)s+=((o.x-A.x)*w.x+(o.z-A.z)*w.z)/(d*wl)*3;if(s>bs){bs=s;b=o;}}if(b)b.ps=bs;return b;};
/* ================= how the others play ================= */
const go=(A,x,z,run)=>{const dx=x-A.x,dz=z-A.z,d=hyp(dx,dz),k=d>.10?cl(d/.7,.3,1)/d:0;A.want.x=dx*k;A.want.z=dz*k;A.want.run=!!run&&d>.5&&(A.sta>.25||A.run&&A.sta>.05);return d;};
/* where a flying ball comes down to about hand height */
const fall=(B,y)=>{const t=Math.max(0,(B.v.y+Math.sqrt(Math.max(0,B.v.y*B.v.y+2*BAL.G*Math.max(0,B.p.y-y))))/BAL.G);return[B.p.x+B.v.x*t,B.p.z+B.v.z*t,t];};
const brain=(A,dt)=>{const W=A.W,M=W.m,B=W.B;if(!M||M.ph!=='live')return;const S=W.S,L=M.L,h=M.hoop(A),own=M.own(A),H=B.held,w=A.want;w.prot=0;w.hup=0;A.guardOn=false;A.man=null;A.tight=0;A.th-=dt;
 if(A.act&&(A.act.k==='stumble'||A.act.k==='shot'||A.act.k==='lay'||A.act.k==='dunk')){w.x=w.z=0;return;}
 /* ---- a loose ball, a rebound ---- */
 if(!H){const p=B.pass;if(p){if(p.to===A){const f=fall(B,.9);go(A,f[0],f[1],1);return;}}
  const f=fall(B,B.p.y>1.7?1.7:.5),sh=B.shot&&!B.rim&&!B.brd;let first=!p;if(first&&!sh){const d=hyp(A.x-f[0],A.z-f[1]);for(const o of M.T[A.team])if(o!==A&&!o.me&&hyp(o.x-f[0],o.z-f[1])<d)first=false;}
  if(first&&!sh){const d=go(A,f[0],f[1],1);/* up for it */if(B.p.y>1.55&&B.p.y<2.45&&B.v.y<0&&d<.75&&!A.act&&A.y<=0&&rnd()<dt*9){A.act={k:'block',t:0,two:1};BALP.jump(A,.34);}return;}
  if(sh||!p){/* in front of the basket, one a little further out */const a=(A.ix-(M.n-1)/2)*1.0+(A.team?.25:-.25),q=M.at(B.shot?B.shot.H:h,A.team===M.pos?1.9:1.25,a);go(A,q[0],q[1],hyp(A.x-q[0],A.z-q[1])>1.4);return;}}
 /* ---- his team has it ---- */
 if(M.pos===A.team){if(H===A)ball(W,M,A,dt,h,L);else off(W,M,A,dt,h,L);return;}
 guard(W,M,A,dt,own,L,H);};
const ball=(W,M,A,dt,h,L)=>{const B=W.B,d=BPL.dist(A,h),near=W.near(A,o=>o.team!==A.team),nd=near?near[1]:9,o=near&&near[0],ux=(h.x-A.x)/(d||1),uz=(h.z-A.z)/(d||1);const ahead=o?((o.x-A.x)*ux+(o.z-A.z)*uz):-1,inway=o&&nd<1.35&&ahead>.1;
 if(!M.full&&!M.clr){/* back behind the bow first */const a=cl(Math.atan2(A.x-h.x,(A.z-h.z)*h.f),-1.2,1.2),q=M.at(h,M.far+.15,a);go(A,q[0],q[1],1);if(nd<1)A.want.prot=1;return;}
 if(!A.pl||A.th<=0){A.th=L.re*(.7+rnd()*.8);const con=W.contest(A,h),late=M.sc<5||M.full&&M.clk<3,K=S_=>S_;
  /* how good a shot is this? */let q=(d<1.5?.95:d<3?.66:d<5.2?.52:d<6.0?.50:d<7.2?.22:0)*(1-.75*con)*(nd>1.7?1.25:nd>1.2?1:.72);if(A.bonT>W.t)q*=1.3;if(late)q=1;
  const T=M.n>1?mate(M,W,A,null):null,tq=T&&T.ps>3.1?(BPL.dist(T,h)<2.4?.9:.56)+(T.ps-3.1)*.25:0;
  const thr=M.lv===0?.42:.50,hot=rnd()<(M.lv===2?.75:.55);
  if(q>thr&&hot&&d<7.6||late&&d<9){A.pl={k:'shoot'};}
  else if(T&&!(T.me&&0)&&tq>q&&rnd()<.72){A.pl={k:'pass',T};}
  else if(inway&&rnd()<[.25,.5,.72][M.lv]){A.pl={k:'move'};}
  else if(d>1.2&&rnd()<.8){/* past him on one side */A.pl={k:'drive',s:A.pl&&A.pl.s||(rnd()<.5?-1:1)};if(rnd()<.25)A.pl.s*=-1;}
  else A.pl={k:'hold',s:rnd()<.5?-1:1};
  if(B.pass)A.pl=null;}
 const p=A.pl;if(!p)return;
 if(p.k==='shoot'){A.pl=null;if(BPL.shoot(W,A)){const a=A.act;if(a&&(a.k==='shot'||a.k==='lay')){const pump=a.k==='shot'&&nd<1.2&&rnd()<.16;if(pump){A.act={k:'fake',t:0};const u=o;if(u&&!u.brain){}A.th=.5;}else a.auto=a.TR+g4()*L.sg*1.15*(a.k==='lay'?.9:1);}}return;}
 if(p.k==='pass'){A.pl=null;BPL.pass(W,A,p.T);return;}
 if(p.k==='move'){const L2=d>4.8?['cross','legs','hesi','back','stepb']:d<3?['spin','cross','stepb','back']:['cross','spin','back','hesi','legs','stepb'];const k=L2[Math.floor(rnd()*L2.length)];BPL.move(W,A,k);A.pl={k:k==='stepb'?'hold':'drive',s:-(A.hand?1:-1)};if(k==='stepb')A.pl={k:'shoot'},A.th=.42;else A.th=.5+rnd()*.3;return;}
 /* the way to the basket, round who stands there */let tx=h.x+(-ux)*.35,tz=h.z+(-uz)*.35;if(p.k==='drive'){if(inway){const s=p.s;tx=A.x+ux*1.2-uz*s*1.15;tz=A.z+uz*1.2+ux*s*1.15;}go(A,tx,tz,d>1.6);if(d<2.9&&!A.act&&(nd>1.0||!inway||d<1.5)&&A.th<L.re*.8)A.pl={k:'shoot'};else if(d<1.25&&!A.act)A.pl={k:'shoot'};}
 else{/* keeps it going, drifts along the bow */const a=Math.atan2(A.x-h.x,(A.z-h.z)*h.f)+p.s*.25,q=M.at(h,Math.max(3.6,Math.min(d,M.far)),cl(a,-1.3,1.3));go(A,q[0],q[1],0);if(nd<.95)A.want.prot=1;}};
/* without the ball: wide apart, now and then to the basket */
const off=(W,M,A,dt,h,L)=>{const B=W.B,H=B.held,full=M.full;if(!A.ct||A.ct.t<W.t){const cut=A.ct&&!A.ct.cut&&rnd()<.34;A.ct={cut,t:W.t+(cut?1.5:1.6+rnd()*2.4),a:cut?0:[0,-1,1][(A.ix+(rnd()<.25?1:0))%3]*(1.0+rnd()*.25)+(A.ix?0:(rnd()-.5)*1.6),r:cut?1.0:(rnd()<.5?M.far-.15:3.9)};}
 const c=A.ct;let q=M.at(h,c.r,c.a);/* not where the one with the ball is */if(H&&hyp(H.x-q[0],H.z-q[1])<1.7&&!c.cut)q=M.at(h,c.r,c.a>0?c.a-1.5:c.a+1.5);const d=go(A,q[0],q[1],c.cut||hyp(A.x-q[0],A.z-q[1])>2.4);if(d<.35&&c.cut)c.t=0;};
/* in defence: between his man and the basket */
const guard=(W,M,A,dt,own,L,H)=>{const B=W.B,T=M.T[1-A.team];let m=T[A.ix]||T[0];/* somebody is through: whoever is nearest steps in */if(H&&H!==m&&M.n>1){const dh=BPL.dist(H,own),hd=M.T[A.team][H.ix],da=BPL.dist(A,own);if(dh<3.4&&hd&&BPL.dist(hd,own)>dh+.25&&!M.T[A.team].some(o=>o!==A&&o!==hd&&BPL.dist(o,own)<da))m=H;}
 A.man=m;const has=m===H,d=BPL.dist(m,own)||1,ux=(own.x-m.x)/d,uz=(own.z-m.z)/d,sh=m.act&&(m.act.k==='shot'||m.act.k==='lay'||m.act.k==='fake'||m.act.k==='dunk');
 let gap=has?L.gap*(d>6.4?1.5:1)+(m.hold?-.1:0):Math.min(d*.45,1.1+(H?cl(hyp(H.x-m.x,H.z-m.z)*.12,0,.9):0));if(d<1.4)gap=Math.min(gap,.55);if(sh)gap=.5;
 /* he sees where his man is a moment late */const k=1-Math.exp(-dt/(.05+L.re*.32));A.mx=A.mm===m?mx(A.mx,m.x+m.vx*.10,k):m.x;A.mz=A.mm===m?mx(A.mz,m.z+m.vz*.10,k):m.z;A.mm=m;let x=A.mx+ux*gap,z=A.mz+uz*gap;if(!has&&H){x=mx(x,H.x,.10);z=mx(z,H.z,.10);}
 const e=go(A,x,z,0);A.want.run=e>.85&&A.sta>.05;A.guardOn=has?hyp(A.x-m.x,A.z-m.z)<3.2:e<.8;if(!has||A.act)A.want.hup=0;const dist=hyp(A.x-m.x,A.z-m.z);if(has&&sh&&dist<1.8){A.want.hup=1;/* does he fall for it? */if(!A.act&&A.y<=0&&dist<1.45&&A.jt!==m.act){const a=m.act,due=a.k==='shot'?a.t>a.TR-.34+L.re*.25:a.k==='lay'?a.t>a.TR-.30:a.k==='dunk'?a.t>a.tk-.05:a.t>.16;if(due){A.jt=a;const p=a.k==='fake'?.30*L.fool:a.k==='dunk'?.45*L.swat:.62*L.swat+.12;if(rnd()<p){A.act={k:'block',t:0};BALP.jump(A,a.k==='dunk'?.5:.38);}}}}
 else if(has&&dist<1.05&&!m.held&&!A.act&&A.y<=0&&rnd()<dt*L.st*(m.prot>.5?.4:1))BPL.steal(W,A);};
BPL.brain=brain;
/* ================= shown again, slowly ================= */
const N3=(a,v)=>a.push(v.x,v.y,v.z),pack=A=>{const P=A.P,a=[A.x,A.z,P.hip[0],P.hip[1],P.hip[2],P.yaw,P.lean,P.roll,P.sy,...P.ub,...P.head];if(!P.hands)return null;for(const h of P.hands){N3(a,h.p);N3(a,h.u);N3(a,h.f);N3(a,h.pole);}for(const f of P.feet){N3(a,f.b);N3(a,f.n);N3(a,f.t);}return[a,P.hands[0].v,P.hands[1].v,P.mouth];};
const unpack=(A,F0,F1,k,Q)=>{const a=F0[0],b=F1[0];let i=0;const n=()=>{const v=mx(a[i],b[i],k);i++;return v;},v=o=>{o.set(n(),n(),n());};Q.x=n();Q.z=n();const P=Q.P;P.hip=[n(),n(),n()];P.yaw=a[i]+nrm(b[i]-a[i])*k;i++;P.lean=n();P.roll=n();P.sy=n();P.ub=[n(),n(),n()];P.head=[n(),n()];for(const h of P.hands){v(h.p);v(h.u);v(h.f);v(h.pole);}for(const f of P.feet){v(f.b);v(f.n);v(f.t);}P.hands[0].v=F0[1];P.hands[1].v=F0[2];P.mouth=F0[3];};
const mkQ=()=>({x:0,z:0,P:{free:1,own:false,sy:1,hands:[0,1].map(()=>({p:V(),u:V(),f:V(),pole:V(),v:null,w:1})),feet:[0,1].map(()=>({b:V(),n:V(),t:V(),out:.30,ku:.25,kz:1,bend:.09}))}});
BPL.pack=pack;BPL.unpack=(A,F0,F1,k,Q)=>unpack(A,F0,F1,k,Q);BPL.mkQ=mkQ;
/* which ones: profile.ball.g.rp 2 every basket of his own and everybody's dunks · 1 dunks · 0 none */BPL.repOn=(A,dk)=>{const v=P0().rp;return v===2?dk||!!A&&A===BPL.on?.me:v===1&&dk;};
BPL.rec=(H,dt)=>{const M=H;if(H.rep)return;const R_=M.rbuf=M.rbuf||[];if((M.rt=(M.rt||0)+dt)>=1/31){const B=H.W.B,F={d:M.rt,b:[B.p.x,B.p.y,B.p.z],q:B.q.clone(),hb:H.W.S.hoops.map(h=>h.bend),A:H.W.A.map(A=>[A,pack(A)])};M.rt=0;R_.push(F);while(R_.length>100)R_.shift();}
 if(M.repIn>0&&(M.repIn-=dt)<=0){M.repIn=0;const B=H.W.B,dk=H.lastShot!=='far',L=[];for(let i=R_.length-1,t=0;i>=0&&t<(dk?1.75:2.3);i--){L.unshift(R_[i]);t+=R_[i].d;}if(L.length<12||L[0].A.length!==H.W.A.length)return;const A=B.by||H.me,h=H.W.hoopFor(A),/* from the side he doesn't come from */x0=(L[0].A.find(q=>q[0]===A)||[0,[[h.x]]])[1],s=x0&&x0[0][0]>h.x?-1:1;/* a shot from further out: from the side, him and the basket in one picture */const X0=x0&&!dk?x0[0]:null,D=X0?hyp(X0[0]-h.x,X0[1]-h.z):0;H.rep={far:!dk,L,t:0,T:L.reduce((a,f)=>a+f.d,0),Q:new Map(),h,A,f:46,skip(){H.rep=null;},cam(H,dt,p,l){const S=H.S,k=H.rep.t/H.rep.T;if(X0){const mxx=mx(X0[0],h.x,.5),mz=mx(X0[1],h.z,.5),nx=-(h.z-X0[1])/D,nz=(h.x-X0[0])/D,sg=nx*-Math.sign(mxx||1)>0?1:-1,r=3.1+D*.62;S.W(mxx+nx*sg*r,1.75,mz+nz*sg*r,p);S.W(mx(mxx,H.rep.bx??mxx,.35),1.35,mx(mz,H.rep.bz??mz,.35),l);return;}const a=s*mx(1.25,.95,k),r=mx(5.2,3.9,k);S.W(h.x+Math.sin(a)*r,mx(1.9,1.6,k),h.z+h.f*Math.cos(a)*r,p);S.W(mx(H.rep.bx??h.x,h.x,.5),mx(1.25,1.65,k),mx(H.rep.bz??h.z,h.z,.5),l);}};cue('ballWhoosh');}};
/* draws the kept frames instead of the game; true while it runs */
BPL.repTick=(H,dt)=>{const r=H.rep;if(!r)return false;if(!r.L)return false;const k0=r.t/r.T;r.t+=dt*(r.far?.85:k0>.35&&k0<.86?.40:.80);if(r.t>=r.T){H.rep=null;return false;}let t=r.t,i=0;while(i<r.L.length-2&&t>r.L[i+1].d){t-=r.L[i+1].d;i++;}const F=r.L[i],G=r.L[i+1],k=cl(t/Math.max(G.d,.001),0,1),S=H.S;
 F.A.forEach(([A,p],j)=>{const g=G.A[j];if(!p||!g||!g[1]||g[0]!==A)return;let Q=r.Q.get(A);if(!Q)r.Q.set(A,Q=mkQ());unpack(A,p,g[1],k,Q);const T=A===H.me?hsAv():A.T;if(T)BALP.draw(Q,S,T,A===H.me?avatar:A.g,dt*.4);});
 const B={p:_a.set(mx(F.b[0],G.b[0],k),mx(F.b[1],G.b[1],k),mx(F.b[2],G.b[2],k)),q:F.q.clone().slerp(G.q,k)};r.bx=B.p.x;r.bz=B.p.z;BAL.show(S,B,H.bm);S.hoops.forEach((h,j)=>{if(h.part){h.part.rotation.x=h.f*cl(mx(F.hb[j],G.hb[j],k),-.2,.6);h.part.updateMatrix();h.part.updateWorldMatrix(true,true);h.bw=1;}});return true;};
/* ================= the panel (G) ================= */
const P0=()=>{const p=BPL.pro();p.g=p.g&&typeof p.g==='object'?p.g:{};const g=p.g;if(![1,2,3].includes(g.n))g.n=1;if(![0,1,2].includes(g.lv))g.lv=1;if(![11,21].includes(g.to))g.to=11;if(![2,4,6].includes(g.min))g.min=4;if(g.full==null)g.full=1;if(![0,1,2].includes(g.rp))g.rp=2;return g;};
const seg=(k,v,L)=>`<div class="sg">${L.map(([x,t])=>`<button data-k="${k}" data-v="${x}"${x===v?' class="on"':''}>${t}</button>`).join('')}</div>`;
BPL.menu=H=>{const E=BPL.el,M=H.match;if(!E||H.menu)return;H.menu=1;H.K.clear();H.rb=0;const draw=()=>{const g=P0(),two=H.S.hoops.length>1,fl=two&&!!g.full,o=H.match&&H.match.ph==='end'?H.match:null,w=BPL.pro().w||[0,0,0];
  E.p.innerHTML=(o?`<h3>${o.pts[o.my]>o.pts[1-o.my]?'You win':'You lose'} <b>${o.pts[o.my]} : ${o.pts[1-o.my]}</b></h3><table><tr><th></th><th>Points</th><th>Rebounds</th><th>Assists</th><th>Steals</th><th>Blocks</th></tr>${o.all.map(A=>`<tr class="t${A.team}"><td>${esc(A.nm)}</td><td>${A.st.p}</td><td>${A.st.r}</td><td>${A.st.a}</td><td>${A.st.s}</td><td>${A.st.b}</td></tr>`).join('')}</table>`:`<h3>Play a game</h3>`)
   +(BPL.netRow?BPL.netRow(H):'')+(two?`<label>Court</label>${seg('full',fl?1:0,[[1,'Whole court'],[0,'One basket']])}`:'')+`<label>Players</label>${seg('n',g.n,[[1,'1 v 1'],[2,'2 v 2'],[3,'3 v 3']])}`+(fl?`<label>Minutes</label>${seg('min',g.min,[[2,'2'],[4,'4'],[6,'6']])}`:`<label>Play to</label>${seg('to',g.to,[[11,'11'],[21,'21']])}`)+`<label>Level</label>${seg('lv',g.lv,LV.map((l,i)=>[i,l.n]))}<label>Replays</label>${seg('rp',g.rp,[[2,'My baskets'],[1,'Dunks'],[0,'Off']])}<small>Won: ${LV.map((l,i)=>l.n+' '+(w[i]||0)).join(' · ')}</small><div class="bt"><button data-go="1" class="go">${o?'Play again':H.match?'Start over':'Play'}</button>${H.match&&!o?'<button data-go="2">End game</button>':''}<button data-go="0">${H.match&&!o?'Back':'Shoot around'}</button></div>`;
  for(const b of E.p.querySelectorAll('button'))b.onclick=()=>{try{cue('uiTick'in CUE?'uiTick':'ballCheck');}catch(e){}if(b.dataset.k){P0()[b.dataset.k]=+b.dataset.v;saveProfile();draw();return;}const go=+b.dataset.go;if(go===0&&H.match&&H.match.ph==='end'||go===2)(BPL.endGame||(H=>H.match.end()))(H);BPL.menuOff();if(go===1)BPL.play(H);else if(!H.match&&!H.W.B.held)BPL.fetch(H.W,H.me);};};H.menuDraw=draw;draw();E.p.hidden=false;if(document.pointerLockElement)document.exitPointerLock();};
BPL.play=H=>{const g=P0(),fl=H.S.hoops.length>1&&!!g.full,q={n:g.n,lv:g.lv,full:fl,to:fl?g.min:g.to};if(BPL.netPlay&&BPL.netPlay(H,q))return;BPL.match(H,q);};
BPL.menuOff=()=>{const H=BPL.on;if(BPL.el)BPL.el.p.hidden=true;if(!H||!H.menu)return;H.menu=0;H.mo=H.t;if(!H.gone&&!document.pointerLockElement)lockPointer();};
BPL.menuKey=c=>{if(c==='Enter'){const b=BPL.el.p.querySelector('.go');if(b)b.click();}else if(c==='KeyG')BPL.menuOff();};
{const s0=BPL.shoot;BPL.shoot=(W,A)=>{const M=W.m;if(M&&!M.full&&!M.clr&&M.ph==='live'&&A.has){if(A===BPL.on?.me)BPL.word('Take it back first',0);return true;}return s0(W,A);};}
}
