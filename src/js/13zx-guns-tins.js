/* ---------- cans and bottles to shoot at, for your own planets ----------
   'gtins' (Build → House → Garden), in styles. What stands on it are moving parts t0, t1...: a shot (or a blow, or water) sends a can flying, and it can be hit again in the air; a bottle breaks. What stood on a can that's gone falls too.
   They come back when all are down, or 6 s after the last hit. They are in ENEMIES only while you're near and on foot, so nothing else on the planet minds them. TINS.all() = every row that's awake.
   A style: put(K,T) draws what they stand on and names the places: T(x,y,z,'c'|'b',[places it stands on]) */
const TINS=globalThis.TINS={L:new Map(),all:()=>[...TINS.L.values()]};
{const V3=THREE.Vector3,PI=Math.PI,rn=(a,b)=>a+Math.random()*(b-a),lat=(p,n=20)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n);
const it={id:'gtins',name:'Cans and bottles',cat:'home',th:'earth',price:140,make:LATER};ITEMS.push(it);ITEM_BY.gtins=it;RAD.gtins=1.05;BPCOST.gtins={sticks:8,copper:2};{const g=BROOMS.house.find(r=>r[0]==='garden');if(g)g[2].push('gtins');}
/* ---- the things themselves, standing on y 0 ---- */
const LAB=[0xd8402f,0xf2b632,0x2f7f8f,0x4f9a4a,0xe8e0cc],GLS=[0x3f7a4a,0x8a5226,0x4a86a8,0xb8cfc0];
const can=(K,g,i)=>{const tin=K.mat('tinm',{color:0xc9ccd0,roughness:.32,metalness:.75}),lb=K.mat('tinl'+i%5,{color:LAB[i%5],roughness:.6}),cr=K.mat('tinc',{color:0xf4ecd8,roughness:.7});
  K.put(g,lat([[0,.004],[.036,.004],[.039,.001],[.041,.004],[.039,.008],[.0385,.022],[.0385,.100],[.039,.114],[.041,.118],[.039,.121],[.036,.118],[0,.117]]),tin,0,0,0,{gr:'r'});K.put(g,lat([[.0385,.021],[.0395,.022],[.0395,.100],[.0385,.101]]),lb,0,0,0,{gr:'r'});K.put(g,lat([[.0394,.050],[.0402,.051],[.0402,.074],[.0394,.075]]),cr,0,0,0,{gr:'r'});
  /* a star on the label */const s=new THREE.Shape();for(let k=0;k<10;k++){const a=k*PI/5+PI/2,r=k%2?.0042:.0098;s[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}K.put(g,new THREE.ExtrudeGeometry(s,{depth:.0016,bevelEnabled:false}),lb,0,.0625,.0392,{gr:'u'});
  /* the lid, bent up */if(i%2)K.put(g,lat([[0,0],[.033,0],[.034,.0015],[0,.002]],16),tin,-.030,.136,0,{rz:1.15,gr:'r'});};
const bot=(K,g,i)=>{const gl=K.mat('btl'+i%4,{color:GLS[i%4],roughness:.12,metalness:.05}),lb=K.mat('btp',{color:0xf0e4c4,roughness:.8}),fat=i%3===1;
  K.put(g,lat(fat?[[0,.010],[.030,.004],[.042,.002],[.046,.010],[.047,.080],[.040,.108],[.020,.128],[.015,.140],[.015,.172],[.019,.176],[.019,.186],[.014,.188],[0,.186]]:[[0,.010],[.026,.004],[.034,.002],[.037,.010],[.037,.120],[.030,.146],[.016,.170],[.0135,.182],[.0135,.224],[.017,.228],[.017,.238],[.013,.240],[0,.238]],22),gl,0,0,0,{gr:'r'});const h=fat?.030:.045;K.put(g,lat([[fat?.0465:.0368,h],[fat?.0480:.0380,h+.001],[fat?.0476:.0380,h+.044],[fat?.0460:.0366,h+.045]],22),lb,0,0,0,{gr:'r'});K.put(g,lat([[.011,fat?.184:.236],[.012,fat?.202:.256],[0,fat?.203:.257]],10),K.mat('cork',{color:0xb98a55,roughness:.95}),0,0,0,{gr:'r'});};
const PL=new WeakMap();
const put=(K,L,f)=>{const P=[];f((x,y,z,k,on)=>{P.push({x,y,z,k,on});});P.forEach((p,i)=>{const k=L.t==='can'?'c':L.t==='bot'?'b':p.k,q=K.part('t'+i,p.x,p.y,p.z);(k==='b'&&!p.on&&!P.some(o=>o.on&&o.on.includes(i))?bot:can)(K,q,i);});};
/* ---- what they stand on ---- */
const barrel=(K,x,z,h,r)=>{const p=[];for(let i=0;i<=10;i++){const u=i/10;p.push([r*(.82+.18*Math.sin(u*PI)),h*u]);}K.put(K.F,lat([[0,.02],[r*.76,.02],[r*.78,0],...p,[r*.78,h],[r*.76,h-.025],[0,h-.025]],24),K.a,x,0,z,{gr:'v'});
  for(const u of[.10,.30,.70,.90]){const q=r*(.82+.18*Math.sin(u*PI));K.put(K.F,lat([[q-.002,h*u-.022],[q+.007,h*u-.021],[q+.008,h*u+.021],[q-.002,h*u+.022]],24),K.h,x,0,z,{gr:'r'});for(let i=0;i<2;i++){const a=.4+u*5+i*.12;K.put(K.fine,SHP.ball(.006,6,5),K.h,x+Math.cos(a)*(q+.008),h*u,z+Math.sin(a)*(q+.008));}}
  /* the gaps between the staves */for(let i=0;i<14;i++){const a=i/14*PI*2;K.put(K.fine,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([.03,.25,.5,.75,.97].map(u=>{const q=r*(.82+.18*Math.sin(u*PI))+.0005;return new V3(Math.cos(a)*q,h*u,Math.sin(a)*q);})),8,.0022,4),K.mat('gap',{color:0x2a1a10,roughness:1}),x,0,z,{gr:'r'});}};
const plank=(K,w,y,z,d=.20)=>{K.box(K.F,w,.038,d,K.a,0,y-.019,z,{b:.007,gr:'h'});for(const s of[-1,1])for(const q of[-1,1])K.put(K.fine,SHP.ball(.0065,7,5),K.h,s*(w/2-.16),y+.001,z+q*d*.28).scale.y=.45;};
const crate=(K,x,y,z,w,h,d,ry)=>{const g=K.grp(K.F,x,y,z,0,ry,0),n=4,b=h/n;for(let i=0;i<n;i++)for(const s of[-1,1]){K.box(g,w,b-.012,.018,K.a,0,b*(i+.5),s*(d/2-.009),{b:.003,gr:'h'});K.box(g,.018,b-.012,d-.04,K.a,s*(w/2-.009),b*(i+.5),0,{b:.003,gr:'z'});}for(const a of[-1,1])for(const c of[-1,1])K.box(g,.05,h,.05,K.a,a*(w/2-.02),h/2,c*(d/2-.02),{b:.006,gr:'v'});for(let i=0;i<4;i++)K.box(g,w,.018,d/4-.010,K.a,0,h-.009,-d/2+(i+.5)*d/4,{b:.003,gr:'h'});for(const s of[-1,1])for(const i of[0,1,2,3])K.put(K.fine,SHP.ball(.005,6,5),K.h,x+Math.cos(ry)*s*(w/2-.02)+Math.sin(ry)*(d/2+.006),y+b*(i+.5),z-Math.sin(ry)*s*(w/2-.02)+Math.cos(ry)*(d/2+.006));};
styled('gtins',{awake:1,top:null,seat:null,ink:.006,sz:[.8,1.4,{h:1.05}],
  fins:[['a','Wood','W,P','oak'],['h','Metal','MET','iron'],['t','On it',{mix:'Cans and bottles',can:'Cans',bot:'Bottles'},'mix']],
  anim:(P,rec,L)=>tins(P,rec,L),
  styles:[
   {id:'rail',name:'Fence rail',build(K,L){for(const s of[-1,1]){K.box(K.F,.085,.93,.085,K.a,s*.72,.465,0,{b:.012,gr:'v'});K.box(K.F,.05,.50,.05,K.a,s*.72,.24,-.155,{b:.008,gr:'v',rx:.62});K.put(K.F,SHP.ball(.05,9,6),K.a,s*.72,.0,0).scale.y=.3;}K.box(K.F,1.52,.075,.036,K.a,0,.50,.058,{b:.008,gr:'h',rz:.03});for(const s of[-1,1])K.put(K.fine,SHP.ball(.009,7,5),K.h,s*.72,.50+s*.022,.078);plank(K,1.80,.965,0);put(K,L,T=>{for(let i=0;i<6;i++)T(-.70+i*.28,.965,.015*((i*7)%3-1),i%2?'b':'c');});}},
   {id:'barrels',name:'Two barrels',d:{a:'walnut'},build(K,L){barrel(K,-.58,0,.72,.27);barrel(K,.58,0,.72,.27);plank(K,1.86,.758,0,.24);put(K,L,T=>{[-.76,-.50,-.24,.50,.76].forEach((x,i)=>T(x,.758,.02*(i%2?1:-1),i%2?'b':'c'));/* a little tower in the middle */T(.02,.758,0,'c');T(.115,.758,0,'c');T(.0675,.878,0,'c',[5,6]);});}},
   {id:'pyramid',name:'Can pyramid',d:{a:'pine',t:'can'},build(K,L){crate(K,0,0,0,.86,.44,.46,.05);crate(K,.03,.44,0,.62,.36,.38,-.09);put(K,L,T=>{const n=[4,3,2,1],ix=[];let k=0;n.forEach((m,r)=>{ix[r]=[];for(let i=0;i<m;i++){ix[r].push(k++);T(.03+(i-(m-1)/2)*.090,.80+r*.1205,0,'c',r?[ix[r-1][i],ix[r-1][i+1]]:undefined);}});});}}]});
const SUP={barrels:{7:[5,6]},pyramid:{4:[0,1],5:[1,2],6:[2,3],7:[4,5],8:[5,6],9:[7,8]}};
/* ================= how they fly ================= */
const _a=new V3(),_q=new THREE.Quaternion(),TIN=['kn-impact-tin-medium-000'];
function near(p,r){const d=p.distanceTo(camera.position);return d<r?1-d/r:0;}
function play(n,p,g,rate){const k=near(p,45);if(k>0)try{sample(n,{g:g*k,rate:rate*rn(.93,1.07)});}catch(e){}}
function tins(P,rec,L){const lk=L||{},st=lk.s||'rail',sup=SUP[st]||{},B=[];for(let i=0;P['t'+i];i++){const m=P['t'+i];B.push({i,m,h:m.position.clone(),v:new V3(),w:new V3(),on:1,fly:0,rest:0,t:0,p:new V3(),sup:sup[i],glass:lk.t==='bot'?!sup[i]&&!Object.values(sup).some(s=>s.includes(i)):lk.t==='can'?false:st==='rail'?i%2===1:st==='barrels'?i<5&&i%2===1:false});}
  if(!B.length)return null;const G={B,seen:0,live:0,last:0,since:0,run:0};
  for(const b of B)b.E={r:.10,tin:1,pos:()=>b.p,hit(o){if(!b.on)return null;G.since=0;G.idle=0;const d=o.dir||_a.set(0,0,0),loc=_a.copy(d).applyQuaternion(b.m.parent.getWorldQuaternion(_q).invert());
     if(b.glass){b.on=0;b.m.visible=false;live(b,0);const c='#'+new THREE.Color(GLS[b.i%4]).getHexString(),n=b.p.clone().normalize();GUN.fx.chips(b.p,n,c,9);GUN.fx.chips(b.p,n,'#e8f4ee',5);play('glass-smash-'+(1+Math.random()*3|0),b.p,.5,1.1);}
     else{const k=Math.min(1.6,.7+(o.dmg||1)*.08);b.fly=1;b.v.set(loc.x*2.2*k+rn(-.5,.5),rn(3.9,4.7)*Math.sqrt(k),loc.z*2.2*k+rn(-.4,.4));b.w.set(rn(-16,16),rn(-5,5),rn(-16,16));play(TIN[0],b.p,.42,rn(1,1.2));G.run++;if(G.run>1&&window.wzWord)wzWord(b.p.clone(),G.run+'×','');}
     return{};}};
  let l=null;return t=>{const dt=l==null?0:Math.max(0,Math.min(.05,t-l));l=t;TINS.L.set(G,G);G.seen=performance.now();
   const me=!!fp&&!fp.inRocket&&B[0].m.getWorldPosition(B[0].p).distanceTo(camera.position)<70;let up=0,mov=0;G.since+=dt;
   for(const b of B){const m=b.m;b.m.getWorldPosition(b.p);b.p.addScaledVector(_a.copy(b.p).normalize(),b.fly?0:.06);
    if(b.on&&!b.fly&&b.sup&&b.sup.some(i=>!B[i].on||B[i].fly||B[i].rest)){b.fly=1;b.v.set(rn(-.6,.6),.3,rn(-.6,.6));b.w.set(rn(-6,6),0,rn(-6,6));}
    if(b.fly){mov=1;b.v.y-=9.5*dt;m.position.addScaledVector(b.v,dt);m.rotation.x+=b.w.x*dt;m.rotation.y+=b.w.y*dt;m.rotation.z+=b.w.z*dt;if(m.position.y<.04&&b.v.y<0){m.position.y=.04;G.run=0;if(b.v.y<-1.1){b.v.y*=-.36;b.v.x*=.6;b.v.z*=.6;b.w.multiplyScalar(.5);play(TIN[0],b.p,.2,rn(.8,.95));}else{/* it lies there */b.fly=0;b.rest=1;b.on=0;m.rotation.set(PI/2,m.rotation.y,m.rotation.z);live(b,0);}}}
    if(b.on&&!b.rest&&!b.fly)up++;live(b,me&&b.on&&b.back==null);
    /* back where it stood: it grows out of nothing with a little bounce */if(b.back!=null){b.back+=dt;const u=Math.min(1,Math.max(0,b.back)/.28);m.visible=u>0;m.position.copy(b.h);m.rotation.set(0,0,0);m.scale.setScalar(Math.max(.01,u<1?u*(1+.9*(1-u)*Math.sin(u*PI)):1));if(u>=1){b.back=null;m.scale.setScalar(1);}}}
   if(!mov&&up<B.length&&(up===0&&G.since>1.4||G.since>6)){G.since=0;G.run=0;B.filter(b=>!b.on).forEach((b,k)=>{b.on=1;b.rest=0;b.fly=0;b.back=-.07*k;});}};}
function live(b,on){on=!!on;if(!!b.lv===on)return;b.lv=on;const i=ENEMIES.indexOf(b.E);if(on&&i<0)ENEMIES.push(b.E);if(!on&&i>=0)ENEMIES.splice(i,1);}
/* a row that was taken away, or a planet you left: nothing of it stays behind */
TINS.tick=()=>{if(!TINS.L.size)return;const n=performance.now();for(const G of TINS.L.keys())if(n-G.seen>900){for(const b of G.B)live(b,0);TINS.L.delete(G);}};
{const t0=GUN.tick;GUN.tick=dt=>{t0(dt);TINS.tick();};}}
