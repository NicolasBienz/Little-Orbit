/* how many of 8 shots fall, by distance and by how many seconds off the moment (after go.js; then reload) */
(()=>{const H=BPL.on,W=H.W,me=H.me,out=[],h=W.hoopFor(me);H.input=()=>{};
const one=(d,ang,err,mv)=>{const x=h.x+Math.sin(ang)*d,z=h.z+h.f*Math.cos(ang)*d;BALP.put(me,x,z,Math.atan2(h.x-x,h.z-z));W.take(me,'none');me.act=null;me.sta=1;let got=0,miss=0;const e0=W.on;W.on=(n,A,q)=>{if(n==='in')got=1;if(n==='miss')miss=1;};
 for(let i=0;i<8;i++)W.step(.025);if(mv){me.want={x:mv[0],z:mv[1],run:1};for(let i=0;i<16;i++)W.step(.025);me.want={x:0,z:0,run:0};}
 BPL.shoot(W,me);const a=me.act;if(!a){W.on=e0;return null;}a.auto=a.TR+err;let g=null,t=0,re=null;while(!got&&!miss&&t<5){W.step(.0167);t+=.0167;if(a.rel&&re===null){re=[a.rel-a.TR,a.green,W.B.p.y];}}W.on=e0;W.B.still=0;return[got,re,a.k,a.d];};
for(const d of window.SD||[.8,1.2,1.4,2,3,4.2,5.2,6.2,7.5]){const r={};for(const e of window.SE||[0,.03,.07,-.07,.12,-.12,.2]){let n=0,c=0,k='';for(let j=0;j<8;j++){const q=one(d,(j-3.5)*.38,e,null);if(q){c++;n+=q[0];k=q[2]}}r[e]=n+'/'+c+k[0];}out.push(d+' '+JSON.stringify(r));}
return out.join('\n')+(BAL.err?BAL.err.stack:'')})()
