/* helpers for the build mode check (bm.py) */
window.BMS={};
BMS.house=()=>{/* a room of 5x5 in the corner, walls all round it, and floor on the rest */const W=(i,j,d,l=0)=>{const r={lot:'tst',i,j,d,l,style:'plaster'};state.walls[wk('tst',i,j,d,l)]=r;};
 for(let i=0;i<10;i++)for(let j=0;j<10;j++)state.floors[fk('tst',i,j,0)]={lot:'tst',i,j,l:0,style:'oak'};for(let i=0;i<10;i++)W(i,0,0);rebuild();commit();return Object.keys(state.walls).length;};
BMS.scr=p=>{const q=p.clone().project(camera),r=canvas.getBoundingClientRect();return[Math.round(r.left+(q.x+1)/2*r.width),Math.round(r.top+(1-q.y)/2*r.height)];};
BMS.lot=(a,b,y=0)=>BMS.scr(L_(a,b,y));
BMS.out=(a,b)=>BMS.scr(L_(a,b,0).normalize().multiplyScalar(R));
BMS.st=()=>({cr:state.credits,n:Object.keys(state.items).length,un:undoStack.length,re:redoStack.length,tool,it:itemType,sel:popSel&&popSel.key,mv:!!moving,sto:{...state.storage},hov:hover?{bad:!!hover.bad,why:hover.why||'',free:!!hover.free}:null,toast:TL.splice(0).slice(-3)});
BMS.sig=()=>JSON.stringify([Object.entries(state.items).filter(([k])=>k!=='car1').sort((a,b)=>a[0]<b[0]?-1:1),Object.entries(state.doors||{}).sort(),Object.entries(state.windows||{}).sort(),Object.entries(state.storage).filter(q=>q[1]).sort(),state.credits]);
BMS.mid=k=>{const o=objs.items.get(k);if(!o)return null;o.updateMatrixWorld(true);const b=new THREE.Box3();const P=[];/* a point of the thing that a ray from the camera really meets */
 o.traverse(m=>{if(m.isMesh&&m.visible&&!m.userData.ink&&m.geometry?.attributes.position&&!m.isInstancedMesh){const a=m.geometry.attributes.position,n=a.count,st=Math.max(1,Math.floor(n/60));for(let i=0;i<n;i+=st)P.push(new V3().fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld));}});
 b.setFromObject(o);const c=b.getCenter(new V3());let best=null,bd=1e9;const cs=BMS.scr(c),xs=[c,...P];for(const p of xs){const s=BMS.scr(p),d=Math.hypot(s[0]-cs[0],s[1]-cs[1]);if(d<bd&&s[0]>20&&s[0]<1260&&s[1]>90&&s[1]<520){aim({x:s[0],y:s[1]});const q=clickable();if(q&&q.userData.key===k){bd=d;best=s;}}}return best||cs;};
BMS.keys=t=>Object.keys(state.items).filter(k=>state.items[k].type===t);
/* puts the card of a thing in the middle of the belt; where to click */
BMS.card=(room,key)=>{BMN.set('belt');BELT.cat='house';BELT.view='cat';BELT.room=room;BELT.sub=null;if(room==='doors'){BELT.sub=DOOR_BY[key.split(':')[1]].set;}renderTray();const f=()=>{beltLast=performance.now()-50;beltLoop();};for(let i=0;i<30;i++)f();const s=BELT.slots.find(q=>q.e.act===key);if(!s)return null;
 BELT.enter=null;BELT.vel=0;let ok=0,last=9;for(let i=0;i<200&&ok<6;i++){const p=new V3(s.g.position.x,.02,.7).project(BELT.G.cam);if(Math.abs(p.x)>.12){BELT.off+=p.x*BELT.G.halfW;BELT.enter=null;BELT.vel=0;}ok=Math.abs(p.x)<=.12&&Math.abs(p.x-last)<.001&&!BELT.leaving.length?ok+1:0;last=p.x;f();}for(let i=0;i<12;i++)f();
 const p=s.pick.getWorldPosition(new V3()).project(BELT.G.cam),r=BELT.G.cv.getBoundingClientRect();return[Math.round(r.left+(p.x+1)/2*r.width),Math.round(r.top+(1-p.y)/2*r.height),s.lab.textContent];};
/* what of the panels lies over what; buttons cut off */
BMS.over=()=>{const L=['#pop','#styPan','#objIcons','#dock','#beltOpts','header.top','#styPan.on'].map(q=>[q,document.querySelector(q)]).filter(([q,e])=>e&&!e.hidden&&e.offsetHeight&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden');const out=[];
 for(let i=0;i<L.length;i++){const a=L[i][1].getBoundingClientRect();if(a.left<-1||a.top<-1||a.right>innerWidth+1||a.bottom>innerHeight+1)out.push(L[i][0]+' leaves the screen '+[a.left,a.top,a.right,a.bottom].map(Math.round));for(let j=i+1;j<L.length;j++){if(L[i][1].contains(L[j][1])||L[j][1].contains(L[i][1]))continue;const b=L[j][1].getBoundingClientRect(),w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(w>3&&h>3)out.push(L[i][0]+' x '+L[j][0]+' '+Math.round(w)+'x'+Math.round(h));}}
 return out;};
/* the rows of the open panel: one button of each to press */
BMS.rows=()=>{const P=$('pop');if(P.hidden)return[];const out=[];let n=0;const seen=new Set();for(const b of P.querySelectorAll('button,input[type=range]')){if(!b.offsetHeight)continue;const row=b.closest('.dfr,.dsw,.dop,.sty,.styR,#popC')||b.parentNode;if(b.classList.contains('on')||b.getAttribute('aria-pressed')==='true'||b.disabled)continue;if(seen.has(row))continue;seen.add(row);b.dataset.bm=++n;out.push([n,b.tagName,(b.textContent||b.title||b.getAttribute('aria-label')||'').trim().slice(0,24),JSON.stringify({...b.dataset})]);}return out;};
1
/* the camera on a spot of the lot, looking along its j axis at the wall (j 0) */
BMS.cam=(a,b,dist=13,pitch=.72)=>{const d=L_(a,b,0).normalize(),f=L_(a,b-1,0).sub(L_(a,b,0));f.addScaledVector(d,-f.dot(d)).normalize();cam.t.copy(d);const back=f.clone();cam.f&&cam.f.copy&&cam.f.copy(d);cam.dist=dist;cam.pitch=pitch;cam.t.copy(d);return cam.t.toArray();};1
BMS.cam=(a,b,dist=13,pitch=.8)=>{const d=L_(a,b,0).normalize(),f=L_(a,b-1,0).sub(L_(a,b,0));f.addScaledVector(d,-f.dot(d)).normalize();cam.f.copy(d);cam.t.copy(f);cam.dist=dist;cam.pitch=pitch;STEP(3);return 1;};1
/* no drawing while the script works: only the matrices are kept right; BMS.draw(true) for a picture */
{const rr=renderer.render.bind(renderer);BMS.on=true;renderer.render=(s,c)=>{if(BMS.on||s!==scene)return BMS.on?rr(s,c):undefined;s.updateMatrixWorld();c.parent||c.updateMatrixWorld();};BMS.draw=v=>{BMS.on=v;if(v)STEP(2);return 1;};}
{const c0=composer.render.bind(composer);composer.render=(...a)=>{if(BMS.on)return c0(...a);scene.updateMatrixWorld();camera.updateMatrixWorld();};}1
