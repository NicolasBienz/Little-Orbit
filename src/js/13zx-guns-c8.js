/* ---------- shotguns, marksman and sniper rifles: into the engine (13zx-guns-c8) ----------
   GC.T (c4-c6: numbers and movements) + GC.D (c1-c3: drawings) → GUN.add('gc_'+id). The 'gc_' keeps a gun apart from things of the same name (wood is also a material).
   What is translated: names of events (what the engine does itself: 'magin', 'one', 'case'), his body (degrees), pushes (they're in the movements already, so the engine adds only a little), the sounds (c7) */
{
const GC=window.GC,D2=Math.PI/180,PRE='gc_';GC.PRE=PRE;
/* [flash, spare smoke, zoom steps] and what flies out */
const X={dbl:{fl:1.7},saw:{fl:2.1},pump:{fl:1.6},lev:{fl:1.6},drum:{fl:1.4},blun:{fl:2.6,sm:12},semi:{fl:1.5},west:{fl:1.2},ping:{fl:1.15},east:{fl:1.1},dmr:{fl:1},bull:{fl:1},side:{fl:.8},wood:{fl:1.3},huge:{fl:2.4,sm:6},hush:{fl:.22},musk:{fl:1.9,sm:10},pull:{fl:.8},one:{fl:2.2,sm:4}};
const CASE={shells:{r:.0125,l:.054,c:'#cc3a2e'},rifle:{r:.0062,l:.046},light:{r:.0062,l:.028},heavy:{r:.0135,l:.104},small:{r:.0066,l:.036}};
const trk=(t,one)=>{if(!t)return t;const k={...t.k};if(k.body)k.body=k.body.map(([a,v,...e])=>[a,{tw:v[0]*D2,ln:v[1]*D2,cr:v[2],sd:v[3],hp:v[4]*D2},...e]);const ev=[];let n=0;for(const[a,w]of t.ev||[]){if(w==='bang')continue;if(w==='round'){if(one&&!n++)ev.push([a,'one']);continue;}ev.push([a,w]);}ev.sort((a,b)=>a[0]-b[0]);return{d:t.d,k,ev};};
GC.trk=trk;
const cutAt=t=>{const m=t&&t.ev&&t.ev.find(e=>e[1]==='magin');if(m)t.cut=+(m[0]+(t.d-m[0])*.55).toFixed(2);return t;};
GC.reg=id=>{const T=GC.T[id],x=X[id]||{},one=T.load==='one',R=T.reload,sg=T.cls==='shotgun',sp=T.spread,K=T.kick,[X0,Y0,Z0,u,l,r]=T.hold.fp,snd={shot:[GC.SHOT[id].slice()]};{const s=snd.shot[0];snd.shot=[[s[0],s[2],s[1]]];}
 for(const k in GC.CUT)snd[k]=GC.sndRow(k);for(const k in GC.SAME)snd[k]=GC.sndRow(k);for(const k in GC.OWN)snd[k]=GC.sndRow(k);delete snd.case;snd.dry=snd.click;if(T.load!=='mag'||T.mag<3)snd.magin=[];
 const o={n:T.n,cls:T.cls,need:T.need,price:T.price,rank:T.rank,dmg:T.dmg,rate:T.rate,auto:T.auto,mag:T.mag,ammo:T.ammo,load:T.load,reach:T.reach,pellets:T.pellets,pierce:T.pierce,quiet:T.quiet,junk:T.junk,slow:T.slow,
  cone:sg?sp.aim:undefined,spread:{hip:+(sg?sp.hip-sp.aim:sp.hip).toFixed(2),aim:sg?.2:sp.aim,move:sp.move},
  kick:{up:K.up*.62,side:K.side,back:K.back*.28,view:.30,settle:K.settle,keep:.2,pat:(K.pattern||[[.5,1]]).map(([s,v])=>[v,s])},
  aim:{fov:+(T.aim.scope||T.cls!=='shotgun'?70*T.aim.fov:70*T.aim.fov).toFixed(1),...(T.aim.scope?{scope:{kind:T.aim.scope,fov:T.cls==='sniper'?[70*T.aim.fov,35*T.aim.fov]:[70*T.aim.fov]}}:{}),d:T.aim.d||(T.aim.scope?.33:.42)},
  hold:{fp:{p:[X0+.010,Y0+.028,Z0-.010],r:[u,l+4,r],...(T.hold.s?{s:T.hold.s}:{})},...(T.hold.tp?{tp:T.hold.tp}:{}),...(T.hold.more||{})},rest:T.rest,open:T.open,snd,fl:x.fl||1,swell:0,case:T.case||CASE[T.ammo],hole:sg?.03:T.ammo==='heavy'?.07:.035,push:sg?.16:T.ammo==='heavy'?1:.4,
  make:K=>GC.draw(id,K)};
 for(const n of['fire','last','draw','away','look','idle','dry'])if(T[n])o[n]=trk(T[n]);
 if(one)o.reload={start:trk(R.in),one:trk(R.one,1),end:trk(R.out),first:trk(T.empty,1)};else{o.reload=cutAt(trk(R));if(T.empty)o.empty=cutAt(trk(T.empty));}
 /* now and then the clip bites his thumb */if(T.oops){const op=cutAt(trk(T.oops));o.empty.ev.unshift([0,g=>{if(g.own&&Math.random()<1/12)g.oo=1;}]);o.tick=(dt,g)=>{if(g.oo){g.oo=0;GUN.play(g,'empty',op);}};}
 if(x.sm)o.flash=(q,g)=>{const n=g.own&&!fp.tp?.5:1,v=new THREE.Vector3();for(let i=0;i<x.sm;i++){const s=i/x.sm;v.copy(q.dir).multiplyScalar((1.2+5*s)*n).add(new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(1.3*n));GUN.fx.puff(q.from,v,(.05+.05*Math.random())*n,.8+.8*Math.random(),i%3?'#e9e3d6':'#cfc7b8',{grow:3,drag:2.6,g:.35});}};
 return GUN.add(PRE+id,o);};
for(const id in GC.T)GC.reg(id);
}
'c8';
