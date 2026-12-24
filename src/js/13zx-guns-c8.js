/* ---------- shotguns, marksman and sniper rifles: into the engine (13zx-guns-c8) ----------
   GC.T (c4-c6: numbers and movements) + GC.D (c1-c3: drawings) → GUN.add('gc_'+id). The 'gc_' keeps a gun apart from things of the same name (wood is also a material).
   What is translated: names of events (what the engine does itself: 'magin', 'one', 'case'), his body (degrees), pushes (they're in the movements already, so the engine adds only a little), the sounds (c7) */
{
const GC=window.GC,D2=Math.PI/180,PRE='gc_';GC.PRE=PRE;
/* [flash, spare smoke, zoom steps] and what flies out */
const X={dbl:{fl:1.7},saw:{fl:2.1},pump:{fl:1.6},lev:{fl:1.6},drum:{fl:1.4},blun:{fl:2.6,sm:12},semi:{fl:1.5},west:{fl:1.2},ping:{fl:1.15},east:{fl:1.1},dmr:{fl:1},bull:{fl:1},side:{fl:.8},wood:{fl:1.3},huge:{fl:2.4,sm:6},hush:{fl:.22},musk:{fl:1.9,sm:10},pull:{fl:.8},one:{fl:2.2,sm:4}};
const CASE={shells:{r:.0125,l:.054,c:'#cc3a2e'},rifle:{r:.0062,l:.046},light:{r:.0062,l:.028},heavy:{r:.0135,l:.104},small:{r:.0066,l:.036}};
/* what he sees through each telescope: its own hairs, edge and wear (48 units from the middle to the edge) */
const ink='#14112b',red='#e0452f',ln=(d,w)=>`<path d="${d}" stroke-width="${w}"/>`,rl=(d,w,c=red)=>`<path d="${d}" stroke="${c}" stroke-width="${w}"/>`,tx=(x,y,t,c=ink,z=2.4)=>`<text x="${x}" y="${y}" font-size="${z}" font-family="Fredoka,sans-serif" font-weight="600" fill="${c}" stroke="none" text-anchor="middle">${t}</text>`,ci=(r,w,c=ink)=>`<circle r="${r}" stroke="${c}" stroke-width="${w}"/>`,rng=(n,f)=>[...Array(n)].map((_,i)=>f(i)).join('');
const scr=(L,o=.22)=>L.map(d=>`<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width=".25" stroke-linecap="round"/>`).join('');
const SCP={
 /* a soldier's: three red roofs one under the other, a curve to judge how far */east:{rim:'#3a3f46',dot:'none',hair:ln('M-46 0H-18M18 0H46',.9)+rl('M-1.6 2.2L0 0L1.6 2.2M-1.2 5.6L0 4L1.2 5.600M-1 9L0 7.700L1 9',.55)+rng(6,i=>ln(`M${-16+i*2} -.6V.6M${16-i*2} -.6V.6`,.25))+ln('M-26 17C-20 13.500 -14 11.500 -8 10.600M-26 19H-8',.3)+rng(4,i=>tx(-24+i*5,12.8+[2.0,.2,-1.1,-2.0][i],[2,4,6,8][i],ink,1.9))},
 dmr:{rim:'#b79a62',dot:'none',hair:ln('M-46 0H-20M20 0H46M0 20V46',1.3)+rl('M-7 0A7 7 0 0 1 -2.4 -6.600M7 0A7 7 0 0 0 2.4 -6.600M-7 0A7 7 0 0 0 -2.4 6.600M7 0A7 7 0 0 1 2.4 6.600',.7)+`<circle r=".7" fill="${red}" stroke="none"/>`+rng(4,i=>ln(`M${-1.6+i*.3} ${10+i*3}H${1.6-i*.3}`,.3))},
 bull:{rim:'#5f7f4a',dot:'none',hair:ln('M-46 0H-5M5 0H46M0-46V-5M0 5V46',.45)+ci(5,.55)+`<circle r=".35" fill="${ink}" stroke="none"/>`},
 side:{rim:'#8a8f98',hair:ln('M-46 0H-12M12 0H46M0 12V46',1.5)+ln('M-12 0H12M0 -10V12',.25),over:scr(['M-30 12L-18 20','M-27 11L-20 16','M14 -31L24 -25'])},
 wood:{rim:'#1f2a44',hair:'cross'},
 huge:{rim:'#6f8a3c',dot:'#e0452f',hair:ln('M-46 0H-24M24 0H46M0 27V46M0-46V-24',1.4)+ln('M-24 0H24M0-24V27',.22)+rng(11,i=>i===5?'':ln(`M${(i-5)*4} ${i%2?-1.3:-.8}V${i%2?1.3:.8}`,.25))+rng(6,i=>ln(`M${i%2?-1.6:-2.600} ${4+i*4}H${i%2?1.6:2.6}`,.25)+(i%2?'':tx(5,4.8+i*4,(i+1)*100,ink,1.9)))},
 hush:{rim:'#4a5a34',hair:ln('M-46 0H46M0-46V46',.16)+rng(8,i=>i===4?'':`<circle cx="${(i-4)*4}" r=".42" fill="${ink}" stroke="none"/>`)+rng(8,i=>i===4?'':`<circle cy="${(i-4)*4}" r=".42" fill="${ink}" stroke="none"/>`),/* the net hangs over the edge */over:`<g fill="none" stroke="#33451f" stroke-width="1.1" stroke-linecap="round">${rng(26,i=>{const a=i/26*6.283,b=a+.10*Math.sin(i*5),r=46.5,q=41.500+3*Math.sin(i*2.3);return`<path d="M${(Math.cos(a)*r).toFixed(1)} ${(Math.sin(a)*r).toFixed(1)}L${(Math.cos(b)*q).toFixed(1)} ${(Math.sin(b)*q).toFixed(1)}"/>`;})}</g>`+rng(5,i=>{const a=.5+i*1.31;return`<path transform="rotate(${(a*57.3).toFixed(0)}) translate(43.500 0) rotate(${i%2?205:160})" d="M0 0Q4 -2.600 8 0Q4 2.600 0 0Z" fill="${['#5f8a3a','#7fa348','#3f6e34'][i%3]}" stroke="${ink}" stroke-width=".4"/>`;})},
 musk:{rim:'#d9a035',dot:'none',hair:`<path d="M0 46V1.200L-1.500 6V46Z" fill="${ink}" stroke-width=".9"/>`+ln('M-46 .4C-30 -.2 -14 .3 -3 0M3 0C15 .3 32 -.3 46 .3',.5),over:`<circle r="44" fill="#d9a035" fill-opacity=".10"/>`+scr(['M-24 -20L-9 -13','M-21 -21L-14 -18','M20 14L31 25','M22 20L27 25','M5 -34L17 -30'],.35)+`<path d="M44 -6L36 -3L39 1L33 4M39 1L44 5" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".4"/>`},
 pull:{rim:'#e8463a',dot:'none',hair:ln('M0 -46V-30M0 30V46M-46 0H-30M30 0H46',2.2)+ci(13,1.1)+ci(4.6,.5)+`<circle r=".7" fill="${red}" stroke="none"/>`},
 one:{rim:'#c8843a',dot:'#e0452f',hair:ln('M-46 0H46M0-46V46',.14)+ci(20,.18)+rng(36,i=>{const a=i*.17453,l=i%3?1:2.2;return ln(`M${(Math.cos(a)*20).toFixed(2)} ${(Math.sin(a)*20).toFixed(2)}L${(Math.cos(a)*(20+l)).toFixed(2)} ${(Math.sin(a)*(20+l)).toFixed(2)}`,.22);})+rng(4,i=>tx([0,25.500,0,-25.500][i],[-23.800,.9,26,.9][i],['XII','III','VI','IX'][i],'#7a4a1e',2.6)),over:scr(['M-33 8L-25 17','M17 -30L28 -22'],.3)}};
/* seconds of the shot in which he looks up from the telescope and works the bolt */const BOLT={wood:[.26,.96],huge:[.52,1.42],hush:[.20,.80]};
const trk=(t,one)=>{if(!t)return t;const k={...t.k};if(k.body)k.body=k.body.map(([a,v,...e])=>[a,{tw:v[0]*D2,ln:v[1]*D2,cr:v[2],sd:v[3],hp:v[4]*D2},...e]);const ev=[];let n=0;for(const[a,w]of t.ev||[]){if(w==='bang')continue;if(w==='round'){if(one&&!n++)ev.push([a,'one']);continue;}ev.push([a,w]);}ev.sort((a,b)=>a[0]-b[0]);return{d:t.d,k,ev};};
GC.trk=trk;
const cutAt=t=>{const m=t&&t.ev&&t.ev.find(e=>e[1]==='magin');if(m)t.cut=+(m[0]+(t.d-m[0])*.55).toFixed(2);return t;};
GC.reg=id=>{const T=GC.T[id],x=X[id]||{},one=T.load==='one',R=T.reload,sg=T.cls==='shotgun',sp=T.spread,K=T.kick,[X0,Y0,Z0,u,l,r]=T.hold.fp,snd={shot:[GC.SHOT[id].slice()]};{const s=snd.shot[0];snd.shot=[[s[0],s[2],s[1]]];}
 for(const k in GC.CUT)snd[k]=GC.sndRow(k);for(const k in GC.SAME)snd[k]=GC.sndRow(k);for(const k in GC.OWN)snd[k]=GC.sndRow(k);delete snd.case;snd.dry=snd.click;if(T.load!=='mag'||T.mag<3)snd.magin=[];
 const o={n:T.n,cls:T.cls,need:T.need,price:T.price,rank:T.rank,dmg:T.dmg,rate:T.rate,auto:T.auto,mag:T.mag,ammo:T.ammo,load:T.load,reach:T.reach,pellets:T.pellets,pierce:T.pierce,quiet:T.quiet,junk:T.junk,slow:T.slow,bolt:BOLT[id],
  cone:sg?sp.aim:undefined,spread:{hip:+(sg?sp.hip-sp.aim:sp.hip).toFixed(2),aim:sg?.2:sp.aim,move:sp.move},
  kick:{up:K.up*.62,side:K.side,back:K.back*.28,view:.30,settle:K.settle,keep:.2,pat:(K.pattern||[[.5,1]]).map(([s,v])=>[v,s])},
  aim:{fov:+(T.aim.scope||T.cls!=='shotgun'?70*T.aim.fov:70*T.aim.fov).toFixed(1),...(T.aim.scope?{scope:{hair:'cross',...SCP[id],fov:T.cls==='sniper'?[70*T.aim.fov,35*T.aim.fov]:[70*T.aim.fov]}}:{}),d:T.aim.d||(T.aim.scope?.33:.42)},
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
