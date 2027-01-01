/* ---------- playing with friends: where the others are, on the map (13zy-co-4people3-map) ----------
   Every friend whose figure is drawn on this planet (COP.at, 13zy-co-4people) has a coin on the corner map and on the big one (M): his colour and the first letter of his name, the same colour as his name in the messages (COS.hue, 13zy-co-7screen).
   Its little point shows which way he looks. Further off than the map reaches he sits at its edge, like the pins (08, renderMap): there the point shows where to go. On the big map his name stands under it.
   Names over the heads are gone at 42 m and behind walls; the coin isn't. Looks: css/z-friends-people.css. */
{
let B=null,n=0;const d=new THREE.Vector3(),e=new THREE.Vector3(),q=new THREE.Vector3();
const off=()=>{if(n){n=0;B.replaceChildren();}};
const draw=()=>{if(!fp||CIN.on||LND.on||typeof CO==='undefined'||!CO.role){if(B)off();return;}const L=[];for(const X of COP.all()){const a=COP.at(X.id);if(a&&a.p)L.push([X,a]);}if(!L.length){if(B)off();return;}
 const el=$('minimap'),r=mapRect(el),w=r.width-8,h=r.height-8;if(w<10)return;if(!B){B=document.createElement('div');B.id='mmFr';B.setAttribute('aria-hidden','true');el.insertBefore(B,$('mmPins').nextSibling);}
 while(B.childElementCount>L.length)B.lastChild.remove();while(B.childElementCount<L.length){const c=document.createElement('div');c.className='mmFrd';B.appendChild(c);}n=L.length;
 L.forEach(([X,a],i)=>{const c=B.children[i];d.copy(a.p).normalize();const back=d.dot(fp.p)<0;q.copy(d).multiplyScalar(R).project(mapCam);let x=q.x,y=q.y;const m=Math.max(Math.abs(x),Math.abs(y))/.88,far=back||m>1;
  if(far){let u=x,v=y;const t=Math.hypot(u,v)||1;if(back){u=u/t||0;v=v/t||1;}const k=.88/Math.max(Math.abs(u),Math.abs(v),1e-6);x=u*k;y=v*k;c.style.setProperty('--a',Math.atan2(x,y).toFixed(2)+'rad');}
  else if(a.f){e.copy(d).addScaledVector(a.f,.5/R).normalize().multiplyScalar(R).project(mapCam);c.style.setProperty('--a',Math.atan2(e.x-q.x,e.y-q.y).toFixed(2)+'rad');}
  c.classList.toggle('edge',far);if(c._h!==X.id){c._h=X.id;c.style.background=COS.hue(X.id);}if(c._n!==X.n){c._n=X.n;c.textContent=([...(X.n||'')][0]||'?').toUpperCase();c.dataset.n=X.n||'';}
  c.style.left=((x+1)/2*w).toFixed(1)+'px';c.style.top=((1-y)/2*h).toFixed(1)+'px';});};
const m0=renderMap;renderMap=function(){const r=m0.apply(this,arguments);safe(draw);return r;};
}
