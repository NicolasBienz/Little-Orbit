/* ---------- leaving Provisional Home: the planet scanner ----------
   Until you've been to your new home, no other world can be flown to (homeLeft, asked by worldRow in 07b), and the rocket's screens show one big button, LEAVE PROVISIONAL PLANET
   (leaveState says what it reads). It opens the scanner, #scanScr: what's on its screen is the real planet you'd land on (makeNewHome, handed over to createNewHome on launch), with everything
   that grows on it. While you move the sliders a hologram shows the size and roughly the share of water; let go and the scanner looks for one like it, then draws it in line by line.
   Your present planet hangs beside it, to scale. The last few found stay in the strip at the bottom. It borrows the worlds screen's renderer (HP, 14): the two are never open together. */
function homeLeft(){return!!(CREATIVE||profile.homeBoom||(profile.visited&&profile.visited.nhome)||here()==='nhome');}
function leaveState(){const lv=profile.level||0;if(lv<1)return{ok:false,t:'LEAVE PROVISIONAL PLANET',s:'Repair the rocket first'};if(profile.newHome&&rkInside&&RI.dest==='nhome'&&!RI.seat)return{ok:true,t:'SIT DOWN TO LAUNCH',s:'Right click the chair'};if(profile.newHome)return{ok:true,t:'FLY TO '+profile.newHome.name.toUpperCase(),s:'Your new home is waiting'};return{ok:true,t:'LEAVE PROVISIONAL PLANET',s:'Find your new home'};}
function leaveGo(){const L=leaveState();if(!L.ok){toast('Repair the rocket first: it can\'t fly anywhere yet');return;}if(profile.newHome){$('bigScr').hidden=true;try{lockPointer();}catch(e){}launchTo('nhome');return;}openScanner();}
/* the skill each world goes with (its playstyle badge): the market planet is for everybody; your own planets have none */
const WORLD_SKILL={sparta:'killer',maze:'killer',atlantis:'explorer',mining:'miner',magic:'wizard',bolon:'manager',noir:'roleplayer',mecharis:'automator',store:'community'};
const WORLD_SKILL_N={killer:'War Zone',explorer:'Exploration',miner:'Resource gathering',wizard:'Magic',manager:'Management',roleplayer:'Roleplaying',automator:'Factory',community:'Community'};
function skillBadge(id){const k=WORLD_SKILL[id];if(!k)return'';const n=k==='community'?'Community planet':'Skill: '+WORLD_SKILL_N[k];return`<img class="wSkill" src="${imgUri('ps_'+k)}" alt="${n}" title="${n}">`;}

MOUSE_PANELS.push('scanScr');
var SCN={el:null,want:{size:0,water:25},name:'New Home',now:null,job:null,due:0,ph:'holo',rev:0,hist:[],raf:0,last:0,t:0,yaw:0,pitch:.3,vy:.16,R:20,drag:null,busy:0};
function scnBuild(){const el=document.createElement('div');el.id='scanScr';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','Planet scanner');
  el.innerHTML=`<div class="scF"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i>
   <div class="scS"><canvas class="scBg"></canvas><div class="scGl"></div><canvas class="scOv"></canvas><div class="scGlass"></div>
    <header><b>PLANET SCANNER</b><span id="scSt" aria-live="polite"></span></header><div class="scH" aria-label="Planets found so far"></div></div>
   <aside><div class="scRow"><label for="scN">Name</label><input id="scN" type="text" maxlength="24" autocomplete="off" spellcheck="false"></div>
    <div class="scRow"><label for="scS">Size <b id="scSv"></b></label><input id="scS" type="range" step="1"><small id="scSm"></small></div>
    <div class="scRow"><label for="scW">Water <b id="scWv"></b></label><input id="scW" type="range" min="5" max="60" step="1"></div>
    <dl id="scD"></dl><button id="scRe" class="alt"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 0 1 12-4.900M19 12a7 7 0 0 1-12 4.900" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M18.500 3v5.500H13ZM5.500 21v-5.500H11Z" fill="currentColor"/></svg>Another planet</button>
    <button id="scGo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c4 3 5.500 7 5 12h-10C6.500 9 8 5 12 2Z" fill="#fff" stroke="#081426" stroke-width="1.800"/><circle cx="12" cy="9" r="2" fill="#4fb8ff" stroke="#081426" stroke-width="1.400"/><path d="M7 12l-3.500 5H7.500M17 12l3.500 5h-4" fill="#ff5a4a" stroke="#081426" stroke-width="1.800" stroke-linejoin="round"/><path d="M9.500 16c0 3 2.500 5.500 2.500 5.500s2.500-2.500 2.500-5.500Z" fill="#ffd24a" stroke="#081426" stroke-width="1.600"/></svg>Launch</button></aside>
   <button class="scX" aria-label="Close">✕</button></div>`;
  document.body.appendChild(el);SCN.el=el;const q=s=>el.querySelector(s);SCN.bg=q('.scBg');SCN.ov=q('.scOv');SCN.gl=q('.scGl');SCN.h=q('.scH');
  el.addEventListener('keydown',e=>{if(e.code==='Escape'){e.stopPropagation();e.preventDefault();closeScanner();}else if(e.target.closest('input'))e.stopPropagation();});
  addEventListener('keydown',e=>{if(e.code==='Escape'&&!el.hidden){e.stopPropagation();closeScanner();}},true);
  q('.scX').onclick=()=>closeScanner();
  const slide=()=>{SCN.want.size=+$('scS').value;SCN.want.water=+$('scW').value;scnTxt();scnLook(.38);};$('scS').oninput=slide;$('scW').oninput=slide;$('scN').oninput=e=>{SCN.name=e.target.value;};
  $('scRe').onclick=()=>{scnClick();scnLook(.05);};$('scGo').onclick=scnLaunch;
  const ov=SCN.ov;ov.addEventListener('pointerdown',e=>{SCN.drag={x:e.clientX,y:e.clientY};ov.setPointerCapture(e.pointerId);});ov.addEventListener('pointermove',e=>{const d=SCN.drag;if(!d)return;SCN.yaw+=(e.clientX-d.x)*.007;SCN.vy=Math.max(-3,Math.min(3,(e.clientX-d.x)*.25));SCN.pitch=Math.max(-1.1,Math.min(1.2,SCN.pitch+(e.clientY-d.y)*.006));d.x=e.clientX;d.y=e.clientY;});
  for(const n of['pointerup','pointercancel'])ov.addEventListener(n,()=>{SCN.drag=null;});
  SCN.h.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const H=SCN.hist[+b.dataset.i];if(!H||H===SCN.now)return;scnClick();SCN.want={size:H.size,water:H.water};$('scS').value=H.size;$('scW').value=H.water;SCN.due=0;SCN.job=null;scnShow(H);SCN.rev=0;SCN.ph='rev';scnTxt();});}
function scnClick(){try{sample('mechanical-latch-light',{g:.35,rate:1.3});}catch(e){}}
/* ---- the scene: the planet, a hologram of the same size, your present planet, clouds, a rim of air ---- */
function scnScene(){if(SCN.sc)return;const S=SCN.sc=new THREE.Scene();S.add(new THREE.HemisphereLight(0xeaf2ff,0x3a3020,1.25));const dl=new THREE.DirectionalLight(0xfff2dc,2.7);dl.position.copy(HP.sun).multiplyScalar(10);S.add(dl);SCN.cam=new THREE.PerspectiveCamera(24,1,1,8000);
  SCN.piv=new THREE.Group();SCN.spin=new THREE.Group();SCN.piv.add(SCN.spin);S.add(SCN.piv);
  /* the hologram: a grid, and seas that cover about the share you ask for (the middle of the noise is moved) */
  SCN.hm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uW:{value:.25},uA:{value:1},uSd:{value:0}},vertexShader:'varying vec3 vP;varying vec3 vN;varying vec3 vV;void main(){vP=position;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
   fragmentShader:`uniform float uT;uniform float uW;uniform float uA;uniform float uSd;varying vec3 vP;varying vec3 vN;varying vec3 vV;
    float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){vec3 d=normalize(vP);float n=n3(d*2.1+7.+uSd)*.62+n3(d*4.7+3.+uSd)*.27+n3(d*10.+uSd)*.11;float thr=.30+uW*.40;float sea=smoothstep(thr+.012,thr-.012,n),sh=1.-smoothstep(0.,.02,abs(n-thr));
     float la=asin(d.y)*57.2958,lo=atan(d.z,d.x)*57.2958;vec2 g=abs(fract(vec2(la,lo)/15.-.5)-.5)*15.,w=vec2(fwidth(la),min(fwidth(lo),4.))*1.1;float gr=max(1.-smoothstep(0.,w.x,g.x),(1.-smoothstep(0.,w.y,g.y))*step(abs(la),76.));
     float f=pow(1.-abs(dot(vN,vV)),2.2);float ln=.86+.14*sin(gl_FragCoord.y*1.7-uT*9.);vec3 c=mix(vec3(.10,.62,.44),vec3(.12,.42,.86),sea);c=c*.42+vec3(.35,1.,.86)*(gr*.30+sh*.75+f*.85);
     float sw=fract(uT*.34-d.y*.5);c+=vec3(.3,1.,.8)*smoothstep(.93,1.,sw)*.5;gl_FragColor=vec4(c*ln,uA*(.80+.2*f));}`});
  SCN.holo=new THREE.Mesh(new THREE.SphereGeometry(1,96,64),SCN.hm);
  SCN.air=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,uniforms:{uA:{value:1}},vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform float uA;varying vec3 vN;varying vec3 vV;void main(){float f=max(0.,-dot(vN,vV));float a=min(1.,pow(f,1.5)*1.7)*uA;gl_FragColor=vec4(vec3(.42,.82,1.),a);}'}));
  S.add(SCN.air);SCN.spin.add(SCN.holo);
  SCN.cl=new THREE.Group();try{const G=CLOUD_IM.map(o=>o.body.geometry),m=cloudMat,ink=new THREE.MeshBasicMaterial({color:0x1a1c2a,side:THREE.BackSide}),bx=G.map(g=>{g.computeBoundingSphere();return g.boundingSphere.radius;});for(let i=0;i<9;i++){const a=i*2.399,y=((i*.618)%1-.5)*1.3,d=new V3(Math.cos(a)*Math.sqrt(Math.max(.05,1-y*y*.6)),y,Math.sin(a)*Math.sqrt(Math.max(.05,1-y*y*.6))).normalize(),o=new THREE.Group(),j=i%G.length,c=new THREE.Mesh(G[j],m),k=new THREE.Mesh(G[j],ink);k.scale.setScalar(1.09);o.add(c,k);o.userData={d,s:(.105+.05*((i*.37)%1))/bx[j]};o.quaternion.setFromUnitVectors(new V3(0,1,0),d);SCN.cl.add(o);}}catch(e){console.warn('scanner clouds',e);}
  SCN.piv.add(SCN.cl);
  /* where you are now, to scale */SCN.old=new THREE.Group();S.add(SCN.old);try{const st=homeStateFor('home')||state,g=buildMini(st,false);SCN.old.add(g);SCN.oldR=g.userData.R;SCN.og=g;}catch(e){console.warn('scanner home',e);}}
/* ---- looking for one ---- */
function scnLook(wait){SCN.due=wait;SCN.job=null;if(SCN.ph!=='holo'){SCN.ph='holo';SCN.hA=0;}SCN.hm&&(SCN.hm.uniforms.uSd.value=Math.random()*40);scnStat();}
function scnFind(){const w={size:Math.round(SCN.want.size),water:Math.round(SCN.want.water)};let st;try{st=makeNewHome({name:'New Home',size:w.size,water:w.water});}catch(e){console.warn('scanner',e);SCN.due=.5;return;}
  const H={...w,st,g:null};SCN.job={H,go:0};}
function scnWork(){const J=SCN.job;if(!J)return;if(!J.go){J.go=1;return;}/* the ground first, then what stands on it, a few milliseconds a frame */
  if(!J.g){J.g=buildMini(J.H.st,false,MINI_UP,true);J.lf=J.g.userData.lf;J.out={g:J.g.userData.cont,anims:[]};J.it=miniContent(J.H.st,MINI_UP,false,J.out);return;}
  const t0=performance.now();while(performance.now()-t0<9){if(miniCtx(J.H.st,J.lf,()=>J.it.next()).done){const H=J.H;H.g=J.g;H.g.userData.anims=J.out.anims;scnFacts(H);SCN.job=null;SCN.hist.unshift(H);for(const x of SCN.hist.splice(5))scnFree(x);scnShow(H);SCN.ph='rev';SCN.rev=0;try{sample('shimmer-short-soft',{g:.32});sample('move-spring',{g:.12,rate:.7});}catch(e){}scnStat();return;}}}
function scnFree(H){H.g&&H.g.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.userData.own)o.geometry.dispose();});H.g=null;}
function scnShow(H){if(SCN.now&&SCN.now.g)SCN.now.g.removeFromParent();SCN.now=H;SCN.spin.add(H.g);SCN.flag=1;}
/* what's worth knowing about it, counted from the planet itself, and the two places the screen points at */
function scnFacts(H){const st=H.st,R0=H.size/2,I=Object.values(st.items),n=t=>I.filter(x=>x.type===t).length,W=st.water||{},P=I.filter(x=>x.type==='pine').map(x=>new V3(...x.p).normalize()),lk=(W.lakes||[]).slice().sort((a,b)=>b[3]-a[3])[0];
  let best=null,bn=-1;for(const p of P){let c=0;for(const q of P)if(p.angleTo(q)*R0<7)c++;if(c>bn){bn=c;best=p;}}H.pts=[];if(lk)H.pts.push([new V3(lk[0],lk[1],lk[2]).normalize(),'Biggest lake',Math.round(lk[3]*2)+' m across']);if(best)H.pts.push([best,'Wood',bn+' trees']);
  H.f=[['Lakes',(W.lakes||[]).length],['Rivers',(W.rivers||[]).length],['Trees',P.length],['Boulders',n('boulder')],['Wild plants',n('wplant')],['Land',fmt(Math.round(4*Math.PI*R0*R0*(1-H.water/100)))+' m²'],['Once around',Math.round(Math.PI*H.size)+' m']];}
function scnTxt(){$('scSv').textContent=SCN.want.size+' m';$('scWv').textContent=SCN.want.water+'%';for(const id of['scS','scW']){const e=$(id);e.style.setProperty('--f',100*(e.value-e.min)/Math.max(1,e.max-e.min)+'%');}}
function scnStat(){const H=SCN.ph==='rev'||SCN.ph==='on'?SCN.now:null,s=H?'Planet found':'Searching…';if($('scSt').textContent!==s)$('scSt').textContent=s;SCN.el.classList.toggle('found',!!H);$('scGo').disabled=!H||!!SCN.busy;$('scRe').disabled=!H||!!SCN.busy;
  $('scD').innerHTML=(H?H.f:['Lakes','Rivers','Trees','Boulders','Wild plants','Land','Once around'].map(k=>[k,'···'])).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  SCN.h.innerHTML=SCN.hist.map((h,i)=>`<button data-i="${i}" class="${h===SCN.now&&H?'on':''}" aria-label="Planet of ${h.size} metres, ${h.water}% water">${h.pic?`<img src="${h.pic}" alt="">`:'<i></i>'}<span>${h.size} m<br>${h.water}%</span></button>`).join('');}
/* ---- open, close, launch ---- */
function openScanner(){if(!SCN.el)scnBuild();try{document.exitPointerLock();}catch(e){}$('bigScr').hidden=true;if(!HP.cv)hpSetup();if(!HP.r){toast('The scanner can\'t draw on this device');return;}
  const mn=scanMin(),mx=Math.max(mn,maxPlanet()),W=SCN.want;if(!W.size||W.size<mn||W.size>mx)W.size=Math.round((mn+mx)/2/5)*5;const s=$('scS');s.min=mn;s.max=mx;s.value=W.size;$('scW').value=W.water;$('scN').value=SCN.name;$('scSm').textContent=`${mn} to ${mx} m at rocket level ${profile.level}`;SCN.mn=mn;SCN.mx=mx;SCN.busy=0;
  SCN.el.hidden=false;SCN.el.classList.remove('go');scnScene();SCN.gl.appendChild(HP.cv);SCN.R=W.size/2;SCN.t=0;scnTxt();if(!SCN.now)scnLook(1.1);scnStat();SCN.bgW=0;SCN.last=performance.now();if(!SCN.raf)SCN.raf=requestAnimationFrame(scnFrame);try{sample('mechanical-switch-heavy',{g:.4});sample('appear-materialise',{g:.25,at:.1});}catch(e){}setTimeout(()=>{try{SCN.el.querySelector('#scGo').focus({preventScroll:true});}catch(e){}},50);}
function closeScanner(){if(!SCN.el||SCN.el.hidden)return;SCN.el.hidden=true;cancelAnimationFrame(SCN.raf);SCN.raf=0;try{lockPointer();}catch(e){}}
function scnLaunch(){const H=SCN.now;if(!H||SCN.busy||SCN.ph==='holo')return;SCN.busy=1;scnStat();const name=(SCN.name||'').trim()||'New Home';SCN.el.classList.add('go');try{sample('mechanical-lock-heavy',{g:.5});sample('whoosh-medium-soft',{g:.4,at:.25});}catch(e){}
  setTimeout(()=>{H.st.name=name;createNewHome({name,size:H.size,water:H.water,state:H.st});refreshMini();closeScanner();for(const x of SCN.hist)if(x!==H)scnFree(x);SCN.hist=[];if(H.g)H.g.removeFromParent();SCN.now=null;SCN.ph='holo';renderCock();if(!launchTo('nhome'))toast('Could not launch');},900);}
/* ---- every frame ---- */
function scnBack(W,H){const c=SCN.bg,k=Math.min(1.5,devicePixelRatio||1);c.width=W*k;c.height=H*k;const x=c.getContext('2d');x.scale(k,k);const g=x.createRadialGradient(W*.5,H*.45,H*.1,W*.5,H*.5,W*.75);g.addColorStop(0,'#14406a');g.addColorStop(.5,'#0b2444');g.addColorStop(1,'#050d1e');x.fillStyle=g;x.fillRect(0,0,W,H);
  let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<16;i++){const X=r()*W,Y=H*(.2+.6*r())+(X/W-.5)*H*.35,q=H*(.16+.22*r()),n=x.createRadialGradient(X,Y,0,X,Y,q),C=['120,90,220','40,170,190','220,90,150'][i%3];n.addColorStop(0,`rgba(${C},.13)`);n.addColorStop(1,`rgba(${C},0)`);x.fillStyle=n;x.fillRect(X-q,Y-q,q*2,q*2);}
  for(let i=0;i<260;i++){const X=r()*W,Y=r()*H,s=r();x.fillStyle=`rgba(${s>.8?'255,226,170':s<.2?'170,220,255':'255,255,255'},${.25+.6*r()})`;x.beginPath();x.arc(X,Y,.5+r()*r()*1.5,0,7);x.fill();if(s>.965){x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1;x.beginPath();x.moveTo(X-6,Y);x.lineTo(X+6,Y);x.moveTo(X,Y-6);x.lineTo(X,Y+6);x.stroke();}}
  x.strokeStyle='rgba(127,246,255,.05)';x.lineWidth=1;for(let i=0;i<W;i+=36){x.beginPath();x.moveTo(i+.5,0);x.lineTo(i+.5,H);x.stroke();}for(let i=0;i<H;i+=36){x.beginPath();x.moveTo(0,i+.5);x.lineTo(W,i+.5);x.stroke();}}
const _snQ=new THREE.Quaternion(),_snV=new V3();
function scnLight(g,t){const U=g&&g.userData.U;if(!U)return;g.updateWorldMatrix(true,false);g.getWorldQuaternion(_snQ).invert();U.uLight.value.copy(HP.sun).applyQuaternion(_snQ);U.uTime.value=t;}
function scnFrame(now){SCN.raf=0;if(!SCN.el||SCN.el.hidden)return;SCN.raf=requestAnimationFrame(scnFrame);const dt=Math.min(.05,Math.max(0,(now-SCN.last)/1000));SCN.last=now;scnDraw(dt);}
function scnDraw(dt){SCN.t+=dt;const T=SCN.t,r=HP.r;r.toneMappingExposure=.98;const W=SCN.gl.clientWidth,H=SCN.gl.clientHeight;if(!W||!H)return;
  if(SCN.due>0){SCN.due-=dt;if(SCN.due<=0&&!SCN.drag0)scnFind();}else try{scnWork();}catch(e){console.warn('scanner',e);SCN.job=null;SCN.due=.6;}
  const wantR=SCN.want.size/2;SCN.R+=(wantR-SCN.R)*Math.min(1,dt*9);const R0=SCN.R,f=.44+.24*(SCN.mx>SCN.mn?(R0*2-SCN.mn)/(SCN.mx-SCN.mn):1);
  if(SCN.bgW!==W+'x'+H){SCN.bgW=W+'x'+H;scnBack(W,H);}const pr=Math.min(2,devicePixelRatio||1);if(HP.cv.width!==Math.round(W*pr)||HP.cv.height!==Math.round(H*pr)){r.setPixelRatio(pr);r.setSize(W,H,false);}
  /* how far off: the planet takes up f of the height (less on a narrow screen) */const C=SCN.cam,tan=Math.tan(C.fov*Math.PI/360),asp=W/H,ff=Math.min(f,f*asp*.92),D=R0/Math.sin(Math.atan(tan*ff));C.aspect=asp;C.near=Math.max(1,D-R0*3);C.far=D+R0*6;C.position.set(0,0,D);C.lookAt(0,0,0);C.setViewOffset(W,H,-W*.045,H*.045,W,H);C.updateMatrixWorld();
  if(!SCN.drag){SCN.vy+=(.16-SCN.vy)*Math.min(1,dt*1.6);SCN.yaw+=SCN.vy*dt;}SCN.piv.rotation.x=SCN.pitch;SCN.spin.rotation.y=SCN.yaw;SCN.cl.rotation.y=SCN.yaw*1.12+T*.02;
  SCN.holo.scale.setScalar(R0);SCN.air.scale.setScalar(R0*1.16);for(const o of SCN.cl.children){o.position.copy(o.userData.d).multiplyScalar(R0*1.17);o.scale.setScalar(o.userData.s*R0);}
  /* your present planet, at the lower left and just as far away: to scale */
  {const Ro=SCN.oldR||10,hh=D*tan,hw=hh*asp,o=SCN.old;o.position.set(-hw+Math.max(Ro*1.12+hw*.03,hw*.16),-hh*.50+Ro*.15,0);o.visible=hw>hh*.8;o.rotation.set(.3,T*.25,0);scnLight(SCN.og,T);}
  const U=SCN.hm.uniforms;U.uT.value=T;U.uW.value+=(SCN.want.water/100-U.uW.value)*Math.min(1,dt*8);SCN.hA=Math.min(1,(SCN.hA??1)+dt*4);U.uA.value=SCN.hA;
  if(SCN.ph==='rev'){SCN.rev+=dt/1.7;if(SCN.rev>=1){SCN.ph='on';SCN.shot=SCN.now;}}const g=SCN.now&&SCN.now.g;if(g){scnLight(g,T);for(const o of g.userData.anims||[])try{o.userData.anim(dt);}catch(e){}}
  /* above the line the planet, under it the hologram: two halves of the canvas */
  const show=(real)=>{SCN.holo.visible=!real;if(g)g.visible=real;SCN.cl.visible=real;SCN.air.material.uniforms.uA.value=real?1:.55;r.render(SCN.sc,C);};
  const yc=H/2-H*.045,rp=ff*H/2*1.32,y0=yc-rp,y1=yc+rp,e=SCN.rev*SCN.rev*(3-2*SCN.rev),yl=SCN.ph==='rev'?y0+(y1-y0)*e:SCN.ph==='on'?H:0;r.autoClear=false;r.setScissorTest(false);r.clear();
  if(yl>=H)show(true);else if(yl<=0)show(false);else{r.setScissorTest(true);r.setScissor(0,H-yl,W,yl);show(true);r.setScissor(0,0,W,H-yl);show(false);r.setScissorTest(false);}r.autoClear=true;
  if(SCN.shot&&SCN.ph==='on'){const q=SCN.shot;SCN.shot=null;if(!q.pic)try{const c=cv(96,96,x=>{const s=ff*H*1.25*pr;x.drawImage(HP.cv,W*pr*.545-s/2,yc*pr-s/2,s,s,0,0,96,96);});q.pic=c.toDataURL('image/png');scnStat();}catch(e){}}
  scnOver(W,H,yc,ff*H/2,yl,T,dt);}
/* the lines and labels over it */
function scnOver(W,H,yc,rp,yl,T){const c=SCN.ov,k=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(W*k)||c.height!==Math.round(H*k)){c.width=Math.round(W*k);c.height=Math.round(H*k);}const x=c.getContext('2d');x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,W,H);const xc=W*.545,on=SCN.ph==='on',u=Math.max(.72,Math.min(1.25,H/560)),F=(w,s)=>`${w} ${s*u}px Fredoka,system-ui,sans-serif`,cy='#7ff6ff',gr='#40e0a0';x.lineCap='round';x.lineJoin='round';x.textBaseline='middle';
  const txt=(s,X,Y,f,C,a='left')=>{x.font=f;x.textAlign=a;x.lineWidth=4*u;x.strokeStyle='rgba(4,12,26,.85)';x.strokeText(s,X,Y);x.fillStyle=C;x.fillText(s,X,Y);};
  /* two rings of marks round it */const r1=Math.min(rp*1.30,yc-8,H-yc-8,W*.45-8),r2=r1-9*u;x.strokeStyle='rgba(127,246,255,.55)';x.lineWidth=1.6;for(let i=0;i<120;i++){const a=i/120*Math.PI*2+T*.03,l=i%10?4*u:i%30?9*u:15*u;x.globalAlpha=i%10?.45:1;x.beginPath();x.moveTo(xc+Math.cos(a)*r1,yc+Math.sin(a)*r1);x.lineTo(xc+Math.cos(a)*(r1-l),yc+Math.sin(a)*(r1-l));x.stroke();}x.globalAlpha=1;
  const busy=SCN.ph==='holo';x.lineWidth=3.2*u;x.strokeStyle=busy?'#ffd24a':gr;for(let i=0;i<3;i++){const a=-T*(busy?2.6:.25)+i*2.094;x.beginPath();x.arc(xc,yc,r1+5*u,a,a+(busy?.55:.34));x.stroke();}
  /* corners */x.strokeStyle='rgba(127,246,255,.8)';x.lineWidth=3*u;const m=14*u,l=26*u,yb=H-m;for(const[X,Y,a,b]of[[m,m,1,1],[W-m,m,-1,1],[m,yb,1,-1],[W-m,yb,-1,-1]]){x.beginPath();x.moveTo(X,Y+l*b);x.lineTo(X,Y);x.lineTo(X+l*a,Y);x.stroke();}
  if(busy){/* a radar hand sweeping over it */const a=T*2.6;x.save();x.translate(xc,yc);x.rotate(a);for(let i=0;i<18;i++){x.fillStyle=`rgba(64,224,160,${.15*(1-i/18)})`;x.beginPath();x.moveTo(0,0);x.arc(0,0,r2,-i*.045-.045,-i*.045);x.fill();}x.strokeStyle='rgba(140,255,210,.8)';x.lineWidth=2*u;x.beginPath();x.moveTo(0,0);x.lineTo(r2,0);x.stroke();x.restore();}
  if(SCN.ph==='rev'&&yl>0&&yl<H){const q=Math.sqrt(Math.max(0,r1*r1-(yl-yc)*(yl-yc)))||0;if(q>4){const g=x.createLinearGradient(0,yl-34*u,0,yl+3);g.addColorStop(0,'rgba(127,255,220,0)');g.addColorStop(1,'rgba(127,255,220,.42)');x.fillStyle=g;x.fillRect(xc-q,yl-34*u,q*2,37*u);x.strokeStyle='#d8fff2';x.lineWidth=3*u;x.shadowColor=gr;x.shadowBlur=18;x.beginPath();x.moveTo(xc-q,yl);x.lineTo(xc+q,yl);x.stroke();x.shadowBlur=0;}}
  /* how big: a bracket under it */{const Y=Math.min(yc+r1+13*u,H-20*u),n=SCN.R*2;x.strokeStyle='#ffd24a';x.lineWidth=2.6*u;x.beginPath();x.moveTo(xc-rp,Y-6*u);x.lineTo(xc-rp,Y+6*u);x.moveTo(xc-rp,Y);x.lineTo(xc-32*u,Y);x.moveTo(xc+32*u,Y);x.lineTo(xc+rp,Y);x.moveTo(xc+rp,Y-6*u);x.lineTo(xc+rp,Y+6*u);x.stroke();txt(Math.round(n)+' m',xc,Y,F(700,17),'#ffe08a','center');}
  /* your present planet's label */if(SCN.old.visible){const p=_snV.copy(SCN.old.position).project(SCN.cam),X=(p.x+1)/2*W,Y=(1-p.y)/2*H,q=(SCN.oldR||10)/SCN.R*rp;txt('You are here',X,Y+q+22*u,F(600,14),'#bfe6ee','center');txt(Math.round((SCN.oldR||10)*2)+' m',X,Y+q+40*u,F(700,15),'#ffe08a','center');}
  /* what it points out: a line from the spot to its label, only while the spot faces you */
  if(on&&SCN.now&&SCN.now.pts)SCN.now.pts.forEach(([d,a,b],i)=>{SCN.spin.updateWorldMatrix(true,false);const p=_snV.copy(d).multiplyScalar(SCN.R*1.01).applyMatrix4(SCN.spin.matrixWorld),z=p.z/SCN.R;if(z<.12)return;const al=Math.min(1,(z-.12)*5);p.project(SCN.cam);const X=(p.x+1)/2*W,Y=(1-p.y)/2*H,s=X>=xc?1:-1,LX=xc+s*(r1+16*u),LY=yc-r1*(i?.30:.62);const room=(W*.455-r1)>118*u;if(!room)return;
    x.globalAlpha=al;x.strokeStyle=cy;x.lineWidth=2*u;x.beginPath();x.arc(X,Y,8*u,0,7);x.stroke();x.fillStyle=cy;x.beginPath();x.arc(X,Y,2.6*u,0,7);x.fill();x.beginPath();const kx=LX-s*14*u;x.moveTo(X+(kx-X)*.02+s*8*u,Y);x.lineTo(kx,LY);x.lineTo(LX+s*2*u,LY);x.stroke();txt(a,LX+s*8*u,LY-9*u,F(700,16),'#ffffff',s>0?'left':'right');txt(b,LX+s*8*u,LY+10*u,F(600,14),'#9fe9f2',s>0?'left':'right');x.globalAlpha=1;});}
