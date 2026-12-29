/* slowcard.js: what a slow graphics driver (Windows: Chrome and the app go through ANGLE to Direct3D) does to the game, on a computer without a graphics card. It runs before the page's own scripts (newplanet.py puts it there).
   Shaders: every linkProgram is finished only O.ms later, O.par at a time, in the order they were asked for. COMPLETION_STATUS_KHR says so; whoever asks for anything else of an unfinished shader (link status, uniforms, a draw)
     waits the rest of the time with the whole page standing still, as on the real driver, and is written down: which shader, which thing, who called. A shader seen before (same text) comes from the driver's store in O.hit ms;
     SLOWCARD.disk = the store of an earlier visit (__SC.store() → a list), so a second session can be played too.
   Attribute layout: Direct3D makes a shader's vertex half again, inside the draw, the first time it meets whole numbers that aren't normalized (bone numbers): O.layout ms.
   Saves: O.save ms each, as in the Windows app, which writes every save to a file at once and waits until it's on the disk (desktop/preload.js; 0 = the browser's own storage).
   Pictures, shapes, reading back, saving: bytes, how many and how long, by frame. Drawing itself is left out (O.draw=1: draws for real), so what is left of a frame is the page's own work.
   Results in __SC: F frames {t start, gap to the next frame, run in requestAnimationFrame, stall waited for shaders, tb/tn/tms pictures, bb/bn/bms shapes, sb/sms saved, rb read back, links, draws, ph phase}, L links, W waits, SV saves, LT the browser's own list of long frames */
(()=>{'use strict';Error.stackTraceLimit=60;
const O=Object.assign({ms:150,par:3,hit:4,layout:80,draw:0,save:0},window.SLOWCARD||{}),now=performance.now.bind(performance);
const S=window.__SC={O,F:[],L:[],W:[],LT:[],TX:[],RB:[],SV:[],phase:null,desc:null,o:null,m:null,disk:new Set(O.disk||[]),now,store:()=>[...S.disk],on:1};
const fresh=t=>({t,gap:0,run:0,stall:0,tb:0,tn:0,tms:0,bb:0,bn:0,bms:0,sb:0,sn:0,sms:0,rb:0,links:0,draws:0,ph:''});let C=fresh(now()),last=-1;
/* ---- frames ---- */
const raf=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=f=>raf(t=>{if(t!==last){last=t;const a=now();C.gap=a-C.t;S.F.push(C);C=fresh(a);if(S.phase)try{C.ph=S.phase();}catch(e){C.ph='?';}}const b=now();try{return f(t);}finally{C.run+=now()-b;}});
try{new PerformanceObserver(l=>{for(const e of l.getEntries())S.LT.push({t:e.startTime,ms:e.duration,s:e.scripts.map(s=>[s.invokerType,s.invoker.slice(0,60),s.sourceFunctionName,Math.round(s.duration),Math.round(s.forcedStyleAndLayoutDuration),s.sourceCharPosition])});}).observe({type:'long-animation-frame',buffered:true});}catch(e){}
const names=k=>(new Error().stack||'').split('\n').slice(k).map(x=>(x.match(/at (?:async )?(?:Object\.|new )?([\w.$<>\[\] ]+?)(?: \(| \[as|$)/)||[])[1]||(x.match(/:(\d+:\d+)\)?$/)||[])[1]||'?').filter(x=>!/^(P\.|S\.)/.test(x));
/* ---- shaders ---- */
const P=WebGL2RenderingContext.prototype,SH=new WeakMap(),AT=new WeakMap(),J=new WeakMap(),CP=new WeakMap(),CX=new Map(),W=new Array(O.par).fill(0);
const cx=g=>{let n=CX.get(g);if(!n){const c=g.canvas;CX.set(g,n=(c&&(c.id||c.className)||'canvas')+(CX.size?'#'+CX.size:''));}return n;};S.ctx=CX;
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return(h>>>0).toString(36);};
window.slowCardWait=function slowCardWait(end){performance.mark('sw0');while(now()<end);performance.mark('sw1');performance.clearMarks();};/* the marks tell the browser's trace how much of the thread's time was only this waiting */
const wait=(j,why,ms)=>{const t=now(),end=ms?t+ms:j.end;window.slowCardWait(end);const d=now()-t;C.stall+=d;S.W.push({t,ms:d,why,name:j.name,ctx:j.ctx,asked:Math.round(t-j.t),o:S.o&&j.main&&S.desc?S.desc(S.o,S.m):'',by:names(4).slice(0,26).join('<')});};
const need=(p,why)=>{const j=J.get(p);if(!j||j.ok)return;if(now()<j.end)wait(j,why);j.ok=1;S.disk.add(j.key);};
{const f=P.shaderSource;P.shaderSource=function(s,t){const n=(t.match(/#define SHADER_NAME (.+)/)||[])[1]||'',y=(t.match(/#define SHADER_TYPE (.+)/)||[])[1]||'';SH.set(s,{h:hash(t),n:n&&n!==y?y+':'+n:y,l:t.length});return f.call(this,s,t);};}
{const f=P.attachShader;P.attachShader=function(p,s){const L=AT.get(p)||[];L.push(SH.get(s)||{h:'?',n:'?',l:0});AT.set(p,L);return f.call(this,p,s);};}
{const f=P.linkProgram;P.linkProgram=function(p){const L=AT.get(p)||[],key=L.map(x=>x.h).join('-'),t=now(),hit=S.disk.has(key),c=cx(this),j={key,name:(L[1]||L[0]||{}).n,ctx:c,main:!!(this.canvas&&this.canvas.id==='c'),t,ok:0,sig:new Set([''])};
  let w=0;for(let i=1;i<W.length;i++)if(W[i]<W[w])w=i;if(hit)j.end=t+O.hit;else j.end=W[w]=Math.max(t,W[w])+O.ms;J.set(p,j);C.links++;S.L.push({t,end:j.end,hit,name:j.name,ctx:c,ph:C.ph,o:S.o&&j.main&&S.desc?S.desc(S.o,S.m):'',by:names(3).slice(0,26).join('<')});return f.call(this,p);};}
/* the browser here may not know the question 'is it done?': every real driver does */
{const f=P.getExtension,g=P.getSupportedExtensions,K='KHR_parallel_shader_compile';P.getExtension=function(n){return f.call(this,n)||(n===K?{COMPLETION_STATUS_KHR:0x91B1}:null);};P.getSupportedExtensions=function(){const L=g.call(this)||[];return L.includes(K)?L:[...L,K];};}
{const f=P.getProgramParameter;P.getProgramParameter=function(p,q){if(q===0x91B1){const j=J.get(p);return!j||j.ok||now()>=j.end;}need(p,'status');return f.call(this,p,q);};}
for(const n of['getProgramInfoLog','getUniformLocation','getActiveUniform','getActiveAttrib','getAttribLocation','getUniformBlockIndex']){const f=P[n];P[n]=function(p,...a){need(p,n);return f.call(this,p,...a);};}
{const f=P.useProgram;P.useProgram=function(p){CP.set(this,p);return f.call(this,p);};}
/* ---- which numbers go into a shape's corners: whole ones that aren't normalized need another vertex half ---- */
const VA=new WeakMap(),NV={};
{const f=P.bindVertexArray;P.bindVertexArray=function(v){VA.set(this,v||NV);return f.call(this,v);};}
{const f=P.vertexAttribPointer;P.vertexAttribPointer=function(i,n,ty,no,st,of){const v=VA.get(this)||NV;(v.__at||(v.__at=[]))[i]=!no&&ty!==5126&&ty!==5131?1:0;v.__sg=undefined;return f.call(this,i,n,ty,no,st,of);};}
{const f=P.enableVertexAttribArray;P.enableVertexAttribArray=function(i){const v=VA.get(this)||NV;(v.__en||(v.__en=[]))[i]=1;v.__sg=undefined;return f.call(this,i);};}
{const f=P.disableVertexAttribArray;P.disableVertexAttribArray=function(i){const v=VA.get(this)||NV;(v.__en||(v.__en=[]))[i]=0;v.__sg=undefined;return f.call(this,i);};}
const sig=g=>{const v=VA.get(g)||NV;if(v.__sg===undefined){let s='';const a=v.__at||[],e=v.__en||[];for(let i=0;i<a.length;i++)if(a[i]&&e[i])s+=i+',';v.__sg=s;}return v.__sg;};
const drawn=g=>{const p=CP.get(g),j=J.get(p);C.draws++;if(!j)return;if(!j.ok)need(p,'draw');const s=sig(g);if(s&&O.layout&&!j.sig.has(s)){j.sig.add(s);const k=j.key+'|'+s;if(!S.disk.has(k)){S.disk.add(k);wait(j,'layout',O.layout);}}};
{const f=P.drawArrays;P.drawArrays=function(a,b,c){drawn(this);if(O.draw)f.call(this,a,b,c);};}
{const f=P.drawElements;P.drawElements=function(a,b,c,d){drawn(this);if(O.draw)f.call(this,a,b,c,d);};}
{const f=P.drawArraysInstanced;P.drawArraysInstanced=function(a,b,c,d){drawn(this);if(O.draw)f.call(this,a,b,c,d);};}
{const f=P.drawElementsInstanced;P.drawElementsInstanced=function(a,b,c,d,e){drawn(this);if(O.draw)f.call(this,a,b,c,d,e);};}
{const f=P.drawRangeElements;P.drawRangeElements=function(...a){drawn(this);if(O.draw)f.apply(this,a);};}
if(!O.draw)for(const n of['clear','blitFramebuffer','generateMipmap'])P[n]=function(){};
/* ---- pictures, shapes ---- */
const size=(a,k)=>{const s=a[a.length-1];let w,h;if(a.length>k){w=a[k===6?3:4];h=a[k===6?4:5];}else if(s){w=s.videoWidth||s.naturalWidth||s.width||0;h=s.videoHeight||s.naturalHeight||s.height||0;}return[w||0,h||0,s];};
const big=(n,w,h,d,ms,g)=>{const b=w*h*4*(d||1);C.tb+=b;C.tn++;C.tms+=ms;if(b>=1048576||ms>4)S.TX.push({t:now(),ms,w,h,d,ctx:cx(g),n,ph:C.ph,by:names(4).slice(0,14).join('<')});};
{const f=P.texImage2D;P.texImage2D=function(...a){const t=now(),r=f.apply(this,a),[w,h,s]=size(a,6);if(s)big('tex',w,h,1,now()-t,this);return r;};}
{const f=P.texSubImage2D;P.texSubImage2D=function(...a){const t=now(),r=f.apply(this,a),[w,h,s]=size(a,7);if(s)big('sub',w,h,1,now()-t,this);return r;};}
for(const n of['texImage3D','texSubImage3D']){const f=P[n];P[n]=function(...a){const t=now(),r=f.apply(this,a),i=n==='texImage3D'?3:5;if(a[a.length-1])big(n,a[i],a[i+1],a[i+2],now()-t,this);return r;};}
for(const n of['bufferData','bufferSubData']){const f=P[n];P[n]=function(...a){const t=now(),r=f.apply(this,a),q=n==='bufferData'?a[1]:a[2];if(q&&q.byteLength){C.bb+=a.length>4&&a[4]?a[4]*(q.BYTES_PER_ELEMENT||1):q.byteLength;C.bn++;}C.bms+=now()-t;return r;};}
/* ---- reading back, saving ---- */
{const f=P.readPixels;P.readPixels=function(...a){if(typeof a[6]!=='number'){C.rb++;S.RB.push({t:now(),ctx:cx(this),by:names(3).slice(0,10).join('<')});if(!O.draw)return;}return f.apply(this,a);};}
const saved=(k,v,t)=>{const ms=now()-t,l=String(v).length;C.sb+=l;C.sn++;C.sms+=ms;S.SV.push({t,ms,k,l,ph:C.ph,by:names(4).slice(0,8).join('<')});};
{const f=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const t=now();try{return f.call(this,k,v);}finally{if(this===localStorage)saved(k,v,t);}};}
if(O.save){const M=new Map();window.slowCardSaves=d=>{for(const k in d)M.set(k,d[k]);};window.orbitSaves={get:k=>M.has(k)?M.get(k):null,set:(k,v)=>{v=String(v);if(M.get(k)===v)return;const t=now();window.slowCardWait(t+O.save);M.set(k,v);C.stall+=0;saved(k,v,t);},del:k=>{M.delete(k);},keys:()=>[...M.keys()]};}
/* a mark both clocks know: the browser's profile and the page's */
window.slowCardMark=function slowCardMark(){const a=now();while(now()-a<60);return a;};
})();
