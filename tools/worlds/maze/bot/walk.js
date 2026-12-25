/* WALKTO(()=>worldPoint, tip, secs): goes there with W and the mouse, round what's in the way; stops when the tip under the crosshair says tip (a string or list), like somebody who reads the screen. → {t, tip, d} */
(()=>{const ev=(t,c)=>(document.activeElement||document.body).dispatchEvent(new KeyboardEvent(t,{code:c,key:c.replace(/^(Key|Digit)/,'').toLowerCase(),bubbles:true,cancelable:true}));
const look=(x,y)=>(document.pointerLockElement||document.body).dispatchEvent(new MouseEvent('mousemove',{bubbles:true,movementX:x,movementY:y,clientX:640,clientY:360}));
const TIP=()=>{const e=$('bpTip');return e&&e.classList.contains('on')?e.textContent:'';};window.TIP=TIP;
const push=(Q,x)=>{let i=Q.push(x)-1;while(i){const p=i-1>>1;if(Q[p][0]<=x[0])break;Q[i]=Q[p];i=p;}Q[i]=x;},pop=Q=>{const r=Q[0][1],x=Q.pop();if(Q.length){let i=0;for(;;){let c=2*i+1;if(c>=Q.length)break;if(c+1<Q.length&&Q[c+1][0]<Q[c][0])c++;if(Q[c][0]>=x[0])break;Q[i]=Q[c];i=c;}Q[i]=x;}return r;};const st=.25,H=56,N=H*2+1;/* 14 m each way */
function way(P){const o=fp.p.clone(),A=fp.f.clone().addScaledVector(o,-fp.f.dot(o)).normalize(),B=new V3().crossVectors(o,A);const dir=(i,j)=>o.clone().multiplyScalar(R).addScaledVector(A,(i-H)*st).addScaledVector(B,(j-H)*st).normalize();
  const d=P.clone().normalize(),v=d.clone().sub(o.clone().multiplyScalar(d.dot(o))).multiplyScalar(R);let gi=H+v.dot(A)/st,gj=H+v.dot(B)/st;const l=Math.hypot(gi-H,gj-H);if(l>H-2){gi=H+(gi-H)*(H-2)/l;gj=H+(gj-H)*(H-2)/l;}
  const y=fp.y||0,ok=new Int8Array(N*N).fill(-1),free=(i,j)=>{const k=j*N+i;if(ok[k]<0){const q=dir(i,j);ok[k]=fpBlocked(q,y)?0:1;}return ok[k];};
  /* A* */const D=new Float32Array(N*N).fill(1e9),F=new Int32Array(N*N).fill(-1),Q=[[0,H*N+H]];D[H*N+H]=0;let best=H*N+H,bd=1e9,n=0;const h=k=>Math.hypot(k%N-gi,(k/N|0)-gj);
  const seen=new Uint8Array(N*N);while(Q.length&&n++<2600){const k=pop(Q);if(seen[k])continue;seen[k]=1;const hh=h(k);if(hh<bd){bd=hh;best=k;}if(hh<1.1)break;const i=k%N,j=k/N|0;for(const[u,w]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const a=i+u,c=j+w;if(a<1||c<1||a>=N-1||c>=N-1)continue;const m=c*N+a;if(seen[m]||!(free(a,c)&&(!u||!w||free(a,j)&&free(i,c))))continue;const e=D[k]+Math.hypot(u,w);if(e<D[m]){D[m]=e;F[m]=k;push(Q,[e+h(m),m]);}}}
  const L=[];for(let k=best;k>=0;k=F[k])L.push(k);L.reverse();return{L:L.map(k=>dir(k%N,k/N|0)),left:bd*st};}
window.WALKTO=(g,tip,secs=25,o={})=>{const want=tip?[].concat(tip):null,rr=renderer.render;renderer.render=()=>{};let t=0,W=null,wt=0,down=false,run=false,why='time',i=0,far=9;const dt=1/30;
  try{while(t<secs){const P=typeof g==='function'?g():g;if(!P){why='gone';break;}if(CIN.on||dlg){why='talk';break;}const T=TIP();if(want&&want.some(w=>T.includes(w))){why='tip';break;}
    const flat=P.clone().normalize().sub(fp.p).length()*R;far=flat;
    if(!W||(wt-=dt)<0){W=way(P);wt=far<2?1.2:1.6;i=1;}
    while(i<W.L.length-1&&W.L[i].distanceTo(fp.p)*R<.35)i++;
    /* close: look at the thing itself */
    const at=(W.left<.6&&W.L.length-i<6||flat<1.8)&&(flat<2.6)?P.clone():(W.L[Math.min(W.L.length-1,i+2)]||P.clone().normalize()).clone().multiplyScalar(R+(fp.y||0)+1.35);
    const e=fp.p.clone().multiplyScalar(R+(fp.y||0)+1.6),v=at.sub(e),up=fp.p,r=new V3().crossVectors(fp.f,up).normalize();const yaw=Math.atan2(v.dot(r),v.dot(fp.f)),pit=Math.atan2(v.dot(up),Math.hypot(v.dot(r),v.dot(fp.f)));
    const k0=fp.f.clone(),lim=o.turn||.16;const S=window.LOOKK||(window.LOOKK=(()=>{look(100,0);const a=k0.angleTo(fp.f);look(-100,0);return a/100||.0022;})());
    look(Math.max(-lim,Math.min(lim,yaw*.35))/S,-Math.max(-.08,Math.min(.08,(pit-(fp.pitch||0))*.3))/S);
    const go=Math.abs(yaw)<.9&&!(flat<(o.near||.55));if(go!==down){ev(go?'keydown':'keyup','KeyW');down=go;}const rn=go&&!!o.run&&flat>6;if(rn!==run){ev(rn?'keydown':'keyup','ShiftLeft');run=rn;}
    STEP(1,dt);t+=dt;if(!want&&flat<(o.stop||.8)){why='there';break;}}
  }finally{if(down)ev('keyup','KeyW');if(run)ev('keyup','ShiftLeft');renderer.render=rr;}
  return JSON.stringify({why,t:+t.toFixed(1),d:+far.toFixed(1),tip:TIP(),left:W?+W.left.toFixed(1):0});};1})()
;window.WAITF=(f,secs=30)=>{const rr=renderer.render;renderer.render=()=>{};let t=0;try{while(t<secs&&!f()){STEP(1,1/30);t+=1/30;}}finally{renderer.render=rr;}return+t.toFixed(1);};1
