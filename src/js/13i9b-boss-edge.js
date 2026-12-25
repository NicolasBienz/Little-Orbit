/* ---------- a hand you can't see (13i9b) ----------
   Every blow of the Red Monster gives about two seconds of warning, but while you climb and turn the hand is often out of the picture for most of it, and then being hit isn't your own mistake.
   So a hand that is coming at YOU and is outside the picture shows as a golden, inked sweep at the edge of the screen on its side: thin at first, thick and trembling just before the blow. It says where the hand comes from, never where it lands
   (no marks on the floor: the user's rule), and it goes as soon as you look at the hand. BEDG.el = the three sweeps, made with the page; bedTick runs after bossTick. ---------- */
var BEDG={el:[],on:0};
{const b=document.createElement('div');b.id='bossEdge';b.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;overflow:hidden;display:none';
  for(let i=0;i<3;i++){const e=document.createElement('div');e.style.cssText='position:absolute;left:0;top:0;width:0;height:0;opacity:0;will-change:transform,opacity';
    e.innerHTML='<svg viewBox="-100 -40 200 80" style="position:absolute;left:-13vmin;top:-5.2vmin;width:26vmin;height:10.4vmin;overflow:visible"><path d="M-92 24Q0-44 92 24Q0-8-92 24Z" fill="#ffc62e" stroke="#1b0f12" stroke-width="6" stroke-linejoin="round"/><path d="M-44 34Q0 6 44 34Q0 20-44 34Z" fill="#ffe89a" stroke="#1b0f12" stroke-width="5" stroke-linejoin="round"/></svg>';b.appendChild(e);BEDG.el.push(e);}
  document.body.appendChild(b);BEDG.box=b;}
const _bed=new THREE.Vector3();
function bedTick(){const B=BOSS,E=BEDG;let n=0;const me=B.live&&B.g&&!B.dead&&!B.koT&&!B.grab&&B.mode==='fight'&&fp?bhMe():null;
  if(me){const asp=camera.aspect;for(const h of B.hands){const a=h.a;if(!a||!a.set||a.done||a.k==='grab'||n>2)continue;const N=a.Tb-BEAT.t;if(N<0||N>1.6)continue;
      /* only one that is meant for you: its spot is where you stand */if(Math.hypot(a.x-me.x,a.z-me.z)>bhHalf(h.z)+(a.len||0)+2.2||Math.abs((a.ty||0)-me.y)>3.2)continue;
      _bed.set(0,0,0).copy(B.X).multiplyScalar(h.P.x).addScaledVector(B.C,h.P.y+R).addScaledVector(B.F,h.P.z).applyMatrix4(camera.matrixWorldInverse);
      const back=_bed.z>-.1,f=Math.tan(camera.fov*Math.PI/360),d=Math.max(.1,-_bed.z),m=bhHalf(h.z)*.6/d;if(!back&&Math.abs(_bed.x/d)/(f*asp)<1+m&&Math.abs(_bed.y/d)/f<1+m)continue;
      let x=_bed.x,y=_bed.y;if(back)y=Math.min(y,-Math.abs(_bed.z)*.35);const l=Math.hypot(x,y)||1;x/=l;y/=l;const k=1-N/1.6,W=innerWidth/2,H=innerHeight/2,q=Math.min((W*.93)/Math.max(1e-3,Math.abs(x)),(H*.86)/Math.max(1e-3,Math.abs(y))),sh=k>.7?Math.sin(B.t*70)*4*(k-.7):0;
      const s=E.el[n++].style;s.opacity=Math.min(1,.35+k*.9).toFixed(2);s.transform=`translate(${(W+x*q+sh).toFixed(1)}px,${(H-y*q+sh).toFixed(1)}px) rotate(${Math.atan2(x,y).toFixed(3)}rad) scale(${(.6+.75*k).toFixed(3)})`;}}
  for(let i=n;i<E.on;i++)E.el[i].style.opacity=0;if((n>0)!==(E.on>0))E.box.style.display=n?'':'none';E.on=n;}
{const t0=bossTick;bossTick=function(...a){const r=t0.apply(this,a);safe(bedTick);return r;};}
