/* ---------- what looks out of Little's white eyes (Customize: Eyes White, Pupils, Pupil colour) ----------
   LITTLE_PUPILS: [id, name, its own colour (null = ink)]. pupDraw draws one round 0,0 in the eye's own size (half its width = 1, half its height 1.26, y down): the same drawing for the menu's
   buttons (pupIcon) and for his eyes (pupTex: one picture per kind and colour, shared by everybody who wears it). The white round it is in the picture too, so there's nothing to blend.
   Saved with his look: TOON.cfg.pupil and TOON.cfg.pupCol ('' = the pupil's own colour).
   littleEyes (each frame, from littleAnim): his look wanders a little and runs ahead of his head's turns, he blinks, the spiral turns. The shader's side: 12s (uPupT, uLook, uPupR, uBlk) */
const LITTLE_PUPILS=[['pie','Pie-cut'],['round','Round'],['dot','Small dot'],['shiny','Shiny'],['iris','Iris','#2f8fd8'],['cat','Cat','#8fc23a'],['goat','Goat','#d8a13a'],['ring','Ring'],['heart','Heart','#e0263c'],['dollar','Dollar','#1f9a4a'],['star','Star','#f5b417'],['spark','Sparkle','#2aa7c9'],['moon','Moon','#f0b72c'],['bolt','Lightning','#f5b417'],['flame','Flame','#f06a1c'],['drop','Tear','#3f9be0'],['note','Music note'],['spiral','Spiral'],['target','Target','#d8342c'],['cross','Cross']];
const PUP_INK='#0d0b0f',PUP_WHITE='#f7f4ec',pupHas=k=>LITTLE_PUPILS.some(p=>p[0]===k),pupHex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'';
function pupDraw(x,k,col){const own=(LITTLE_PUPILS.find(p=>p[0]===k)||[])[2]||PUP_INK,c=pupHex(col)||own,PI=Math.PI,mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join(''),dk=mix(c,'#000000',.45),lt=mix(c,'#ffffff',.45);
  const el=(X,Y,a,b,f,r=0)=>{x.fillStyle=f;x.beginPath();x.ellipse(X,Y,a,b,r,0,7);x.fill();},pa=(d,f,s,w)=>{const p=new Path2D(d);if(s){x.strokeStyle=s;x.lineWidth=w;x.stroke(p);}if(f){x.fillStyle=f;x.fill(p);}};
  x.lineJoin='round';x.lineCap='round';if(!['pie','round','dot','shiny','iris','cat','goat','ring','target'].includes(k))x.scale(.9,.9);
  if(k==='round')el(0,0,.60,.78,c);
  else if(k==='dot')el(0,0,.31,.39,c);
  else if(k==='shiny'){el(0,0,.76,.98,c);el(-.26,-.42,.25,.31,'#ffffff',.3);el(.27,.40,.13,.17,'#ffffff',.3);el(.10,.66,.06,.07,'#ffffff');}
  else if(k==='iris'){el(0,0,.72,.92,PUP_INK);el(0,0,.64,.84,c);x.save();x.beginPath();x.ellipse(0,0,.64,.84,0,0,7);x.clip();x.lineWidth=.05;for(let i=0;i<30;i++){const a=i/30*PI*2,l=i%3?.95:.7;x.strokeStyle=i%2?dk:lt;x.globalAlpha=.55;x.beginPath();x.moveTo(Math.cos(a)*.34,Math.sin(a)*.44);x.lineTo(Math.cos(a)*.64*l,Math.sin(a)*.84*l);x.stroke();}x.globalAlpha=1;x.restore();el(0,0,.34,.44,PUP_INK);el(-.2,-.34,.15,.19,'#ffffff',.3);}
  else if(k==='cat'){el(0,0,.80,1.02,PUP_INK);el(0,0,.72,.94,c);el(.02,.30,.52,.50,lt);el(0,0,.72,.94,c+'99');pa('M0 -.86C.25 -.45 .25 .45 0 .86C-.25 .45 -.25 -.45 0 -.86Z',PUP_INK);el(-.30,-.42,.12,.15,'#ffffff',.3);}
  else if(k==='goat'){el(0,0,.80,1.02,PUP_INK);el(0,0,.72,.94,c);el(0,-.5,.55,.28,lt+'88');x.fillStyle=PUP_INK;x.beginPath();x.roundRect(-.55,-.19,1.10,.38,.16);x.fill();el(-.32,-.52,.11,.13,'#ffffff',.3);}
  else if(k==='ring'){el(0,0,.66,.84,c);el(0,0,.42,.56,PUP_WHITE);el(0,0,.20,.27,c);}
  else if(k==='heart'){pa('M0 .74C-.52 .34 -.80 .04 -.80 -.28C-.80 -.58 -.58 -.74 -.37 -.74C-.18 -.74 -.06 -.62 0 -.46C.06 -.62 .18 -.74 .37 -.74C.58 -.74 .80 -.58 .80 -.28C.80 .04 .52 .34 0 .74Z',c,PUP_INK,.15);el(-.42,-.40,.16,.12,'#ffffffd9',-.7);}
  else if(k==='dollar'){const S='M.46 -.44C.34 -.70 -.44 -.80 -.48 -.34C-.50 .06 .50 -.10 .50 .34C.48 .82 -.40 .74 -.52 .42';for(const[s,w]of[[PUP_INK,.50],[c,.27]]){pa(S,null,s,w);pa('M0 -1.02V-.70M0 .70V1.02',null,s,w*.82);}pa('M0 -.98V-.70M0 .70V.98',null,c,.21);}
  else if(k==='star'){let d='';for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?.38:.86;d+=(i?'L':'M')+(Math.cos(a)*r).toFixed(3)+' '+(Math.sin(a)*r+.04).toFixed(3);}pa(d+'Z',c,PUP_INK,.17);pa(d+'Z',c);el(-.12,-.22,.10,.14,'#ffffffb0',.4);}
  else if(k==='spark'){pa('M0 -1.02C.07 -.32 .20 -.12 .76 0C.20 .12 .07 .32 0 1.02C-.07 .32 -.20 .12 -.76 0C-.20 -.12 -.07 -.32 0 -1.02Z',c,PUP_INK,.14);pa('M.50 -.80C.52 -.66 .56 -.62 .70 -.60C.56 -.58 .52 -.54 .50 -.40C.48 -.54 .44 -.58 .30 -.60C.44 -.62 .48 -.66 .50 -.80Z',c,PUP_INK,.10);}
  else if(k==='moon')pa('M.22 -.80C-.42 -.72 -.72 -.30 -.66 .14C-.60 .62 -.06 .90 .50 .60C.06 .60 -.22 .30 -.22 -.06C-.22 -.40 -.04 -.66 .22 -.80Z',c,PUP_INK,.15);
  else if(k==='bolt')pa('M.20 -1.0L-.54 .12L-.08 .12L-.26 1.0L.56 -.24L.08 -.24L.40 -1.0Z',c,PUP_INK,.16);
  else if(k==='flame'){pa('M.02 -1.0C.16 -.62 .66 -.36 .66 .22C.66 .66 .36 .88 0 .88C-.38 .88 -.66 .64 -.66 .24C-.66 -.04 -.50 -.20 -.42 -.44C-.28 -.36 -.22 -.26 -.20 -.12C-.04 -.34 .06 -.62 .02 -1.0Z',c,PUP_INK,.15);pa('M.04 -.16C.10 .06 .36 .20 .34 .48C.32 .70 .16 .78 0 .78C-.20 .78 -.34 .66 -.34 .46C-.34 .30 -.24 .22 -.20 .10C-.08 .14 -.02 .02 .04 -.16Z',mix(c,'#ffe37a',.75));}
  else if(k==='drop'){pa('M0 -.92C.16 -.44 .56 -.06 .56 .32C.56 .68 .30 .86 0 .86C-.30 .86 -.56 .68 -.56 .32C-.56 -.06 -.16 -.44 0 -.92Z',c,PUP_INK,.15);el(-.22,.34,.10,.19,'#ffffffc8',.35);}
  else if(k==='note'){pa('M-.20 .52V-.72C.10 -.62 .52 -.52 .50 -.04C.40 -.22 .14 -.30 -.02 -.30V.56',c,c,.10);el(-.27,.54,.30,.23,c,-.35);}
  else if(k==='spiral'){x.strokeStyle=c;x.lineWidth=.17;x.beginPath();for(let i=0;i<=120;i++){const a=i/120*PI*5.4,r=.05+.72*i/120;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}x.stroke();}
  else if(k==='target'){el(0,0,.76,.96,PUP_INK);el(0,0,.68,.88,c);el(0,0,.47,.62,PUP_WHITE);el(0,0,.27,.36,c);}
  else if(k==='cross')pa('M-.50 -.62L.50 .62M.50 -.62L-.50 .62',null,c,.32);
  else/* pie-cut, the oldest one: a slice left out, on the same side as in his black eyes */{x.fillStyle=c;x.beginPath();x.moveTo(-.02,-.02);const a0=PI-.42,a1=PI+.52;for(let i=0;i<=60;i++){const a=a1+(PI*2-(a1-a0))*i/60;x.lineTo(Math.cos(a)*.62,Math.sin(a)*.84);}x.closePath();x.fill();}}
const PUP_TX=new Map();
function pupTex(k,col){k=pupHas(k)?k:'pie';col=pupHex(col);const id=k+col;let t=PUP_TX.get(id);if(t)return t;const S=256,c=cv(S,S,x=>{x.fillStyle=PUP_WHITE;x.fillRect(0,0,S,S);x.translate(S/2,S/2);x.scale(S/2.7,S/2.7);pupDraw(x,k,col);});
  t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;PUP_TX.set(id,t);return t;}
/* a button of Customize: the eye itself, white with an ink line, and what's in it */
function pupIcon(k,col){const c=document.createElement('canvas'),S=88;c.width=S;c.height=S*1.18;const x=c.getContext('2d');x.translate(S/2,c.height/2);x.scale(S/2.4,S/2.4);x.beginPath();x.ellipse(0,0,1.04,1.25,0,0,7);x.fillStyle=PUP_WHITE;x.fill();x.strokeStyle='#14112b';x.lineWidth=.14;x.stroke();x.beginPath();x.ellipse(0,0,.97,1.18,0,0,7);x.clip();pupDraw(x,k,col);return c.toDataURL();}
/* the two rows of Customize: only with white eyes, the pictures in the chosen colour */
function pupRow(el){el.querySelectorAll('.pupgrp').forEach(g=>{const on=TOON.cfg.leye==='white';g.hidden=!on;const r=g.querySelector('[data-look="pupil"]'),c=pupHex(TOON.cfg.pupCol);if(!on||!r)return;
  if(r.dataset.c!==c||!r.children.length){r.dataset.c=c;r.innerHTML=LITTLE_PUPILS.map(([k,n])=>`<button data-v="${k}" title="${n}" aria-label="${n}"><img src="${pupIcon(k,c)}" alt="" draggable="false"></button>`).join('');}
  const k=pupHas(TOON.cfg.pupil)?TOON.cfg.pupil:'pie';r.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===k));});}
/* ---- alive: each T has its own small clock ---- */
function littleEyes(T,dt,st){const U=T.U,E=T.ey||(T.ey={x:0,y:0,tx:0,ty:0,n:.5+Math.random(),b:1+Math.random()*3,bt:9,hy:0,r:0}),L=U.uLook.value;
  /* a blink: down in .06 s, up in .11; now and then two in a row. Not while he sleeps, and no films' lids are touched (uLid) */E.b-=dt;E.bt+=dt;if(E.b<0){E.b=Math.random()<.16?.26:1.8+Math.random()*4.2;E.bt=0;}
  U.uBlk.value=st.lie?0:E.bt<.06?E.bt/.06:E.bt<.09?1:E.bt<.20?1-(E.bt-.09)/.11:0;
  if(U.uEye.value<.5)return;
  E.n-=dt;if(E.n<0){const far=Math.random()<.55;E.n=far?.5+Math.random()*1.3:1.2+Math.random()*2.6;E.tx=far?(Math.random()*2-1)*.20:0;E.ty=far?(Math.random()*2-1)*.13:0;}
  /* the eyes go first, the head follows */const hy=U.uYaw.value,w=dt>0?(hy-E.hy)/dt:0;E.hy=hy;const sx=Math.max(-.2,Math.min(.2,w*.08)),k=1-Math.exp(-dt*26);E.x+=(E.tx+sx-E.x)*k;E.y+=(E.ty-E.y)*k;L.set(Math.max(-.23,Math.min(.23,E.x)),E.y);
  if(U.uPupR.spin)U.uPupR.value=(U.uPupR.value+dt*2.2)%6.2832;}
/* ---- his grin ---- how far the jaw opens for each number of U.uMouth (LITTLE_MOUTHS): 1 as painted, .1 shut. Meditating closes it too */
const LITTLE_JAW=[1,.15,1.16,1.1,.32,1.34,.13,.07];
function littleMouth(T,dt,st){const J=T.U.uJaw,z=(st.zen||0)>.35,q=z?.14:LITTLE_JAW[Math.round(T.U.uMouth.value)||0]??1;J.value+=(q-J.value)*(1-Math.exp(-dt*(z?5:24)));if(q===1&&Math.abs(J.value-1)<.003)J.value=1;}
