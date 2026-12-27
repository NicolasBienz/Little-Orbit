/* ---------- a sign over every machine that stands still: what it waits for ----------
   A Fabricator, Combiner or any maker of 13r4 (and a Steam engine without coal, a motor that has run down) that hasn't worked for FSG_WAIT seconds gets a bubble over it, so a jam can be seen from across the works and from the build camera:
   cream with a good = this one is missing · amber with a good and a bar = full, nobody takes it · red with a crossed good = this one can't go in here · yellow with a bolt = no electricity · yellow with a key = wind it.
   facStuck(N) → null or [kind, good]. At most FSG_MAX, the nearest first; one little picture for each kind and good, made once. */
var FSG={g:null,S:[],m:new Map(),t:0,w:new Map()};const FSG_MAX=24,FSG_WAIT=4,FSG_FAR=70;
function facStuck(N){const R=N.R,k=N.kind;if(k==='spr')return(N.rec.wu||0)>Date.now()||MCFX.pw.have>=MCFX.pw.need&&MCFX.pw.have>0?null:['wind'];if(k==='steam')return R.burn>0||(R.inv.coal||0)>0?null:['need','coal'];if(!facMakes(k))return null;
  const rc=facRec(k,N.rec);if(!rc)return null;if(!(facRate(N)>0))return['power'];if(R.busy>0)return null;if(R.out+rc.n>facOutMax(k))return['full',R.made||facGood(rc)];
  /* something waits at its door that it has no use for */if(R.jam>2)for(const l of FAC.lanes)if(l.to&&l.to.node===N&&l.items[0]&&!rc.need[l.items[0].t])return['wrong',l.items[0].t];
  /* a big heap takes a while: it stands still only when nothing comes in any more */if(FAC.clock-(R.tin??-99)<8&&Object.values(rc.need).some(n=>n>40))return null;let g=null,q=2;for(const t in rc.need){const a=(R.inv[t]||0)/rc.need[t];if(a<1&&a<q){q=a;g=t;}}return g?['need',g]:null;}
const FSG_C={need:'#fff3d6',full:'#ffb03a',wrong:'#ff6a55',power:'#ffd84a',wind:'#ffd84a'},FSG_P={
  power:'<path fill="#fff" stroke="#14112b" stroke-width="2" stroke-linejoin="round" d="M18 2 7 18h7l-2 12 13-17h-8Z"/>',
  wind:'<g fill="#d8912a" stroke="#14112b" stroke-width="2" stroke-linejoin="round"><path d="M14 14h4v15h-4Z"/><path fill-rule="evenodd" d="M15 15C5 19 2 13 3 9s8-6 12 1h2c4-7 11-5 12-1s-2 10-12 6ZM8 9a2 2 0 1 0 .1 0ZM24 9a2 2 0 1 0 .1 0Z"/></g>'};
function facSignMat(k,t){const id=k+(t||'');let M=FSG.m.get(id);if(M)return M;const cv=document.createElement('canvas');cv.width=160;cv.height=192;const x=cv.getContext('2d'),tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  x.lineJoin='round';x.lineWidth=11;x.strokeStyle='#14112b';x.fillStyle=FSG_C[k];x.beginPath();x.moveTo(36,10);x.lineTo(124,10);x.quadraticCurveTo(150,10,150,36);x.lineTo(150,120);x.quadraticCurveTo(150,146,124,146);x.lineTo(98,146);x.lineTo(80,180);x.lineTo(62,146);x.lineTo(36,146);x.quadraticCurveTo(10,146,10,120);x.lineTo(10,36);x.quadraticCurveTo(10,10,36,10);x.closePath();x.fill();x.stroke();
  const s=FSG_P[k]?`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${FSG_P[k]}</svg>`:ICON[t]||'',im=new Image();im.onload=()=>{x.drawImage(im,28,k==='full'?16:26,104,104);
    if(k==='full'){x.lineWidth=20;x.lineCap='round';x.beginPath();x.moveTo(36,126);x.lineTo(124,126);x.stroke();x.lineWidth=8;x.strokeStyle='#ffe9c0';x.stroke();}
    if(k==='wrong'){x.lineCap='round';for(const[w,c]of[[22,'#14112b'],[11,'#fff3d6']]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();x.moveTo(34,122);x.lineTo(126,34);x.stroke();}}tx.needsUpdate=true;};
  const pic=/^<img[^>]*src="([^"]+)/.exec(s);if(pic)icDraw(im,pic[1]);else if(s)im.src='data:image/svg+xml,'+encodeURIComponent((/xmlns=/.test(s)?s:s.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"')).replace('<svg','<svg width="104" height="104"'));
  M=new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,toneMapped:false,fog:false});FSG.m.set(id,M);return M;}
var _fsA=new V3(),_fsC=new V3();
function facSigns(dt){const on=FAC.nodes.size&&!intro&&!flight;if(!on){if(FSG.g)FSG.g.visible=false;return;}
  if((FSG.t-=dt)<=0){FSG.t=.5;camera.getWorldPosition(_fsC);const L=[];for(const N of FAC.nodes.values()){if(!N.mach||!N.R)continue;const s=facStuck(N),k=N.k;if(!s){N.R.stk=0;continue;}if((N.R.stk=(N.R.stk||0)+.5)<FSG_WAIT)continue;const o=objs.items.get(k);if(!o||!o.visible)continue;const d=_fsA.setFromMatrixPosition(o.matrixWorld).distanceTo(_fsC);if(d<FSG_FAR)L.push({N,o,s,d});}
    L.sort((a,b)=>a.d-b.d);if(L.length>FSG_MAX)L.length=FSG_MAX;if(!FSG.g){if(!L.length)return;FSG.g=new THREE.Group();scene.add(FSG.g);}
    while(FSG.S.length<L.length){const q=new THREE.Sprite(facSignMat('power'));q.center.set(.5,.06);q.renderOrder=6;FSG.g.add(q);FSG.S.push(q);}
    FSG.S.forEach((q,i)=>{const a=L[i];q.visible=!!a;q.userData.a=a||null;if(a)q.material=facSignMat(...a.s);});}
  if(!FSG.g)return;FSG.g.visible=true;camera.getWorldPosition(_fsC);for(const q of FSG.S){const a=q.userData.a;if(!a)continue;const e=a.o.matrixWorld.elements,b=a.o.userData.iconS,h=Math.max(facTall(a.N.rec)+.22,b?b.position.y+.26:0)/* over the round picture of what it makes */+.05*Math.sin(FAC.clock*2.6+e[12]);q.position.set(e[12]+e[4]*h,e[13]+e[5]*h,e[14]+e[6]*h);const z=Math.max(.34,Math.min(1.2,q.position.distanceTo(_fsC)*.038));q.scale.set(z,z*1.2,1);}}
{const f0=facFrame;facFrame=function(dt){f0(dt);try{facSigns(dt);}catch(e){if(!FSG.er){FSG.er=1;console.error(e);}}};}
