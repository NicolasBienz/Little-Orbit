"""The wild animals fed with the REAL right mouse button (after go.js, livecheck.js, anitest.js, `eval "GOHOME()"` on a page where New Home wasn't made yet: then it has lakes).
   UP_PORT=8775 python3 tools/items/feedwild.py squirrel:fapple hedgehog:fbeef robin:fcorn tit:fcorn frog:fprawn heron:ffish
   The animal is set down 2 to 4 m away, he holds the food and looks at it; as soon as "Feed" stands on the screen: right click. Says how long it took, whether one piece went, and what coins and XP did."""
import sys,os,json,urllib.request as U
P=os.environ.get('UP_PORT','8771')
def post(p,b):return U.urlopen(U.Request('http://localhost:%s%s'%(P,p),data=b.encode()),timeout=280).read()
ev=lambda s:post('/eval',s).decode()
KS=[q.split(':')[0] for q in sys.argv[1:]]
ev("SUNUP();ANK.fast=1;1")
for k in KS:# one kind after another, in real frames (the shapes are built in slices there), nothing drawn
    ev("(()=>{ANK.dev={none:1};for(const k of %s)ANK.dev[k]=1;const r0=renderer.render;renderer.render=()=>{};try{for(let i=0;i<14&&!ANK.L.find(A=>A.K.id==='%s');i++)STEP(40,.033);}finally{renderer.render=r0;}return 1;})()"%(json.dumps(KS[:KS.index(k)+1]),k))
print(ev('[...new Set(ANK.L.map(A=>A.K.id))].join(" ")'),flush=True)
ev("profile.hot=[null,null,null,null,null,null];if(!fp)enterFP(camera.position.clone().normalize(),null);fp.tp=false;1")
for q in sys.argv[1:]:
    k,f=q.split(':')
    r=ev("""(()=>{const k=%s,f=%s;profile.res[f]=9;profile.hot[0]=f;hotSelect(0);const A=ANK.L.find(A=>A.K.id===k);if(!A)return 'nobody';window.FWA=A;const h0=heldItemTP;let d=k==='heron'||k==='frog'?ASHORE(-.02,A):null;if(!d)d=ANK.spot(A,LIV.you.d,2,5)||LIV.you.d.clone();
 ANK.stop(A);A.q.length=0;A.s=null;A.air=0;A.tree=A.perch=null;A.hid=0;A.d.copy(d);A.gy=null;A.y=groundH(d);A.u.copy(d);A.p.copy(d).multiplyScalar(R+A.y);ANK.tang(A.f,d);A.bt=0;A.tr=Math.max(A.tr,.5);A.hung=1;const w=ANK.off(d,ANK.side(d,1),2.4);TPME(w,{at:A.p.clone()});
 let t=0;const r0=renderer.render;try{renderer.render=()=>{};for(;t<40;t+=.033){STEP(1,.033);if((Math.round(t/.033))%%15===0){const e=A.p.clone().addScaledVector(A.u,.1);TPME(fp.p?fp.p.clone().normalize():w,{at:e});}const O=LIV.offerNow();if(O&&O.K.k===k||O&&O.K.k==='an'&&A.md==='beg')break;if(O&&t>1)break;}}finally{renderer.render=r0;}
 const O=LIV.offerNow();return JSON.stringify({t:+t.toFixed(1),offer:O&&O.K.k,md:A.md,dist:+(A.dist||0).toFixed(2),held:heldItem(),n:profile.res[f],cr:Math.round(profile.credits),xp:Math.round(profile.xp),tip:(document.querySelector('#bptip')||{}).textContent||''});})()"""%(json.dumps(k),json.dumps(f)))
    post('/do',json.dumps([["down","right"],["up","right"]]))
    a=ev("(()=>{const r0=renderer.render;try{renderer.render=()=>{};STEP(60,.033);}finally{renderer.render=r0;}const A=window.FWA;return JSON.stringify({n:profile.res[%s],cr:Math.round(profile.credits),xp:Math.round(profile.xp),act:A&&A.s&&A.s.id||'',hung:A&&+(A.hung||0).toFixed(2)});})()"%json.dumps(f))
    print(k,f,r,'=>',a,flush=True)
