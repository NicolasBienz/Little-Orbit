/* what lies on the graphics card (page file, load it before the flights; trip.sh does with ARR=1): PICS(20) = pictures and drawing targets still there, MB, by where they were made; PICW() = by world. What was there before this file isn't counted */
(()=>{const gl=renderer.getContext(),T=new Map(),B=new Map(),now={},P=WebGL2RenderingContext.prototype;const tgt=t=>t>=34069&&t<=34074?34067:t;let unit=0;
 const st=()=>(new Error().stack||'').split('\n').slice(3,40).map(l=>(l.match(/at (?:new )?([\w$.*<> ]+?) \(/)||[])[1]).filter(n=>n&&!/^(window\.|WebGL|Object\.|Array\.|setTexture|uploadTexture|setValue|upload|texStorage|texImage|renderObject|renderScene|setProgram|generateMip|Proxy)/.test(n)).slice(0,6).join(' <');
 const by=f=>{const b={};for(const e of T.values()){const k=f(e);(b[k]=b[k]||[0,0])[0]+=e.b/1048576;b[k][1]++;}return Object.entries(b).sort((a,b)=>b[1][0]-a[1][0]);};
 const px=(f,t)=>({0x8058:4,0x8C43:4,0x881A:8,0x8814:16,0x8229:1,0x822B:2,0x8051:3,0x8C41:3,0x81A6:4,0x81A5:2,0x88F0:4,0x8CAC:4,0x822D:2,0x822E:4,0x822F:4,0x8230:8,0x8C3A:4,0x1902:4,0x84F9:4}[f]||(t===5131?8:t===5126?16:4));
 const add=(tg,b,s)=>{const t=now[unit+'|'+tgt(tg)];if(!t)return;let e=T.get(t);if(!e){e={b:0,w:here(),s:st(),d:''};T.set(t,e);}e.b+=b;if(s&&!e.d)e.d=s;};
 const wrap=(n,f)=>{const o=gl[n];gl[n]=function(...a){f(a);return o.apply(gl,a);};};
 wrap('activeTexture',a=>unit=a[0]);wrap('bindTexture',a=>now[unit+'|'+a[0]]=a[1]);wrap('deleteTexture',a=>T.delete(a[0]));
 wrap('texStorage2D',([t,l,f,w,h])=>add(t,w*h*px(f)*(l>1?1.33:1)*(t===34067?6:1),w+'x'+h));wrap('texStorage3D',([t,l,f,w,h,d])=>add(t,w*h*d*px(f)*(l>1?1.33:1),w+'x'+h+'x'+d));
 wrap('texImage2D',a=>{const s=a.length>6,w=s?a[3]:a[5]&&a[5].width||0,h=s?a[4]:a[5]&&a[5].height||0;if(w)add(a[0],w*h*px(a[2],s?a[7]:a[4]),w+'x'+h);});
 wrap('texImage3D',a=>add(a[0],a[3]*a[4]*a[5]*px(a[2],a[8]),a[3]+'x'+a[4]+'x'+a[5]));
 window.PICW=()=>by(e=>e.w).map(([k,v])=>k+' '+v[0].toFixed(0)+'MB/'+v[1]).join(', ');
 window.PICS=(n=20)=>by(e=>e.w+' '+e.d+' '+e.s).slice(0,n).map(([k,v])=>v[0].toFixed(1)+' MB '+v[1]+'x '+k).join('\n');})();'ok'
