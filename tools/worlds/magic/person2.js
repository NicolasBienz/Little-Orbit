/* the same person after the story: the wizard's career. Orders from the board (scenes, pests, shows, mixes), new spells, class, workshop, rifts, little stars, dream doors. Loaded after person.js; MANO={stop:null} before it */
(()=>{const M=MAN,V=THREE.Vector3;const OK=c=>LXJB[c.tp]||['foes','show'].includes(c.tp);
const css=s=>M.out.push(['css',s]),B=()=>PW.S(LXWD).k.b;
M.panel=(dt,h)=>{const{once,stop,vis,L}=h;const bk=$('luxBk');
 if(vis('luxCl')){stop();if(once('cl',2)){L('CLASS CARDS');css('#luxCl [data-c]');}return true;}
 if(bk&&!bk.hidden){stop();if(once('bk',1.5)){if(bk.querySelector('.of')){L('NEW SPELL from '+[...bk.querySelectorAll('.of')].map(b=>b.getAttribute('aria-label')).join(' / '));css('#luxBk button.of');}else M.out.push(['tap','Escape']);}return true;}
 if(vis('pwPan')){stop();if(!once('bd',1.1))return true;const q=k=>$('pwPan').querySelector(k);
  for(const c of B().got)if(!OK(c)){const b=q(`[data-f="pw-in:${c.id}"]:not([disabled])`);if(b){css(`[data-f="pw-in:${c.id}"]`);return true;}}
  const w=B().off.filter(OK).find(c=>q(`[data-f="pw-take:${c.id}"]:not([disabled])`));if(w&&B().got.length<3){L('TAKES '+w.t+' ₵'+(w.pay&&w.pay.cr)+' +'+(w.pay&&w.pay.pts));css(`[data-f="pw-take:${w.id}"]`);return true;}
  const t=B().off.find(c=>!OK(c)&&q(`[data-f="pw-toss:${c.id}"]`));if(!B().got.length&&t&&M.ts!==t.id){M.ts=t.id;L('tosses '+t.t);css(`[data-f="pw-toss:${t.id}"]`);return true;}
  M.bw=M.t+45;M.out.push(['tap','Escape']);return true;}
 return false;};
/* cast: a tap when it's the ready one, else drawn */
const cast=(id,h)=>{if(M.pen||LXC.wax<LUX[id].w||!h.once('cast',.75))return;if(lxP().cur===id&&LXC.id!==0&&Math.random()<.6)M.out.push(['left']);else M.draw(id);};
const near=(p,r,dt,h)=>{const d=p.clone().normalize();if(h.D(d)>r)return h.walk(d,dt,r-.3),false;h.stop();return h.face(p,dt,10)<.06;};
let n0=0;M.career=(dt,h)=>{M.hunt=0;const{L,goal,q}=h,S=PW.S(LXWD),r=PW.rank(LXWD);
 if(M.rk!==r){M.rk=r;L(`=== RANK ${r} · ₵${state.credits}`);}
 const lx=lxP();if((lx.pk||0)>0&&fp.y<2&&h.once('book',8)){h.stop();M.out.push(['tap','r']);return;}
 const Q=LXRF.on;if(Q&&Q.p.distanceTo(h.me())<120){goal('rift');if(!Q.F.length||Q.F.some(F=>!F.dead))return void h.walk(Q.d,dt,6);if(Q.gl&&near(Q.p,8,dt,h)&&!M.pen&&h.once('sew',1.3))M.draw(Q.id);return;}
 const A=LXLS.on;if(A&&A.ph==='go'){if(M.ls!==A){M.ls=A;M.lt0=0;}M.lt0+=dt;}/* two and a half minutes for one star, then she has to wait: he fought the soot round her for half an hour */if(A&&A.ph!=='fall'&&A.ph!=='up'&&(M.ls!==A||M.lt0<150||A.home)){goal('little star: '+A.ph+(A.home?' home':''));if(A.ph==='sit'){if(h.D(A.d)<2.4){h.stop();h.face(A.p,dt);h.use();}else h.walk(A.d,dt,2);return;}if(A.home){const s=['shove','float','fair'].find(luxKnows);if(near(A.p,5,dt,h))cast(s,h);return;}if(A.lt<25&&near(A.p,5,dt,h)){cast(luxKnows('glow')?'glow':'spark',h);return;}h.walk(gcAt().clone().normalize(),dt,2.5,A.p.distanceTo(h.me())<6);return;}
 const D=LXDR.on;if(D&&D.ph==='wait'){goal('dream door');if(h.D(D.d)<2.6){h.stop();h.face(D.p,dt);h.use();}else h.walk(D.d,dt,2.2);return;}
 const got=B().got;let b=null,bd=1e9;for(const J of LXJ.values())for(const o of J.P)if(!o.ok&&!o.off&&(!J.ord||o===J.ord.find(q=>!q.ok))/* the bells in their order, as he heard it */){const e=h.D(o.d);if(e<bd){bd=e;b=o;}}
 if(b){goal('order: '+b.c.t);if(b.st>0)return void h.walk(b.d,dt,.9);const s=b.T.k.map(k=>({light:'glow',steam:'rain'})[k]||k).filter(k=>LUX[k]&&luxKnows(k));const e=b.p.distanceTo(h.me());const ey=h.me().addScaledVector(fp.p,1.5),see=magRay(ey,b.p.clone().sub(ey).normalize(),e)>e-.8;if((e<6.5||e<9&&b.hi>2)&&!see){/* something in between: round it */const[x,z]=basisAt(b.d),a=(M.ra=(M.ra||0)+dt*.5);h.walk(b.d.clone().addScaledVector(x,Math.cos(a)*3/MAG_R).addScaledVector(z,Math.sin(a)*3/MAG_R).normalize(),dt,.6);return;}if(e<6.5||e<9&&b.hi>2){h.stop();if(h.face(b.p,dt,11)<.07&&s.length)cast(s[Math.floor(M.t/9)%s.length],h);if((M.ot=(M.oo===b?M.ot||0:0)+dt)>25){M.ot=-1e9;L('ORDER HARD: '+b.c.t+' '+b.p.distanceTo(h.me()).toFixed(1)+' m, hp '+b.hp+' with '+s);M.out.push(['pic']);}M.oo=b;return;}h.walk(b.d,dt,5);return;}
 const c=got.find(OK);if(c){goal('order: '+c.t);if(c.tp==='foes'){M.hunt=1;const F=MAG.foes.filter(F=>!F.dead&&F.mid&&!F.tame&&Math.abs((F.y||0)-(fp.y||0))<4&&F.st!=='stone').sort((a,b)=>h.D(a.d)-h.D(b.d))[0];if(F)h.walk(F.d,dt,7);return;}if(magOffR('villa',fp.p)>12)return void h.walk(magP('villa',0,-4),dt,5);if(LXC.wax>40){const K=Object.keys(LUX).filter(k=>luxKnows(k)&&LUX[k].w<30);n0++;h.face(h.me().addScaledVector(fp.f,6).addScaledVector(fp.p,-1),dt);if(!M.pen&&h.once('sh',1.6))M.draw(K[n0%K.length]);}else h.stop();return;}
 if((M.bw||0)>M.t){const F=MAG.foes.filter(F=>!F.dead&&F.mid&&!F.tame&&Math.abs((F.y||0)-(fp.y||0))<4&&F.st!=='stone').sort((a,b)=>h.D(a.d)-h.D(b.d))[0];M.hunt=1;goal('nothing on the board: looks for pests');if(F)h.walk(F.d,dt,7);return;}
 goal('to the board');const p=luxBoardAt(),d=p.clone().normalize();if(h.D(d)<2){h.stop();h.face(p,dt);h.use();}else h.walk(d,dt,1.8);};
LXEV.push((ev,a,C,g)=>{if(ev==='draw'||ev==='cast'){const G=M.gr||(M.gr={}),k=ev+' '+(g?g[0]:'-');G[k]=(G[k]||0)+1;}});const s0=MANSUM;MANSUM=()=>s0().slice(0,-1)+`,"pts":${PW.S(LXWD).k.p|0},"spells":${Object.keys(lxP().kn).length},"draw":${JSON.stringify(M.gr||{})}}`;return'the wizard';})()
