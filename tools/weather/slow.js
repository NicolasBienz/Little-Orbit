/* For the test browser (after tools/items/lot.js): the year by a clock of the test's own.
   VTPH(.6)          the clock stands at the next time New Home is there in its year          VTWX('storm',secs)  ... secs before the next piece of that weather begins (only in a build with wxB)
   VS(n,dt)          n frames of dt seconds, the clock with them, not drawn                   VTGO(secs)          jumps on by so many seconds
   RATES(dt)         one whole year without drawing: the biggest change a second of everything that matters, as JSON */
(()=>{window.VT=orbNow();ORB.hold=0;orbNow=()=>ORB.hold||VT;
window.VTPH=(p,id=here())=>{SSN.dev={};const T=orbAll()[id].T;let d=p-ssnPh(id,VT);d-=Math.floor(d);VT+=d*T;SSN.t=9;return ssnPh(id,VT).toFixed(3);};
window.VTGO=s=>{VT+=s;SSN.t=9;return ssnPh(here(),VT).toFixed(3);};
window.VTWX=(k,b=0,id=here())=>{for(let n=wxN(VT)+1;n<wxN(VT)+400;n++)if(wxReal(id,n)===k){VT=wxB(n)-b;SSN.t=9;return k+' at '+ssnPh(id,VT).toFixed(3)+' for '+Math.round(wxB(n+1)-wxB(n))+' s';}return'none';};
window.VS=(n,dt=.05)=>{const r=renderer.render;renderer.render=()=>{};try{for(let i=0;i<n;i++){VT+=dt;STEP(1,dt);}}finally{renderer.render=r;}return ssnPh(here(),VT).toFixed(3);};
window.RATES=(dt=.2)=>{const id=ssnHere(),Y=orbAll()[id].T,B={},mx=(k,v)=>{const o=B[k]||(B[k]={l:v,m:0,at:0});const r=Math.abs(v-o.l)/dt;if(r>o.m){o.m=r;o.at=+ssnPh(id,VT).toFixed(3);}o.l=v;};let clear=0,n=0,rough=0;const len=[];let ty='',tl=0;const wa0=wxHear;wxHear=()=>{};VT=Math.ceil(VT);WX.snap=1;seasonTick(dt);
  for(let s=0;s<Y;s+=dt){VT+=dt;if(CTU.uCT)CTU.uCT.value+=dt;SSN.t=9;SSN.ft=0;seasonTick(dt);const S=SSN.S,W=WX;if(s<2)continue;
    mx('clouds’ way, rad',W.T*(typeof WX_DR==='number'?WX_DR:.0075*(1+W.wind*.5)));mx('overcast',W.ov);mx('sunlight',1-.62*W.ov);mx('rain',W.rain);mx('flakes',W.snow);mx('wind',W.wind);mx('wet',W.wet);mx('snow lying',S.snow);mx('fallen leaves',S.litter);mx('leaves on trees',ctCurve(CT_YEAR.count,S.ph));mx('gold',S.gold);mx('ice',S.ice);n++;if(W.ov<.4&&W.fog<.3)clear++;if(W.ty!==ty){ty=W.ty;}}
  wxHear=wa0;const o={};for(const k in B)o[k]=[+B[k].m.toFixed(5),B[k].at];return JSON.stringify({year:Math.round(Y),fair:+(clear/n).toFixed(2),rates:o});};
return'VTPH VTWX VS VTGO RATES';})();
/* pictures (then tools/weather/strip.py): NOON(h) the nearest moment to now at which it's h o'clock on the lot; HUT() four walls and a roof on the lot; CAMS.x the same view every time */
(()=>{const c=()=>LF.get('tst').c;window.NOON=(h=11)=>{const D=dayLen();let e=((h-localHour(c(),VT)+36)%24)-12;VT+=e/24*D;SSN.t=9;return ssnPh(here(),VT).toFixed(3)+' '+WX.ty;};
window.HUT=()=>{const W=(i,j,d)=>{state.walls[wk('tst',i,j,d,0)]={lot:'tst',i,j,d,l:0,style:'wood'};};for(let i=3;i<6;i++){W(i,3,0);W(i,6,0);}for(let j=3;j<6;j++){W(3,j,1);W(6,j,1);}const q=roofRect('tst',1,3,3,6,6);PUT('roof',q.gx,q.gy,q.rot,{...q});rebuild();commit();STEP(3,.05);return Object.values(state.items).filter(r=>r.type==='roof').length+' '+groups.walls.children.length;};
window.LBL=()=>'ph '+ssnPh(here(),VT).toFixed(3)+' '+WX.ty+' snow '+(SSN.S.snow||0).toFixed(2)+' wet '+WX.wet.toFixed(2)+' ov '+WX.ov.toFixed(2);
window.SEE=(e,t,f=55)=>{fp.p.copy(lp(LF.get('tst'),e[0],e[1],0).normalize());VS(3,.02);return VW(LF.get('tst').c,lp(LF.get('tst'),...e),lp(LF.get('tst'),...t),f,960,540);};return 1;})();
/* the view for the pictures: from beside the lot over the hut to two trees put there (the same two, one early, one late); TREE(): one tree from near */
(()=>{const F=()=>LF.get('tst'),A=(gi,gj,tv)=>{const d=lp(F(),gi,gj,0).normalize(),k='wt'+gi+'_'+gj;state.items[k]={type:'pine',p:d.toArray(),f:basisAt(d)[0].toArray(),t0:1,placed:1,tv};};
window.GROVE=()=>{A(12.2,8.4,3);A(12.4,3.2,46);A(14.6,6,91);A(-2,5,12);rebuild();for(let i=0;i<260;i++)ctTick(.05);VS(40,.05);return[...CTW.L.values()].filter(e=>/^wt/.test(e.key)).map(e=>e.key+' '+e.s.off.toFixed(3)).join();};
window.WIDE=()=>SEE([17.5,12.5,5.5],[7.5,4,1.2],58);window.TREE=()=>SEE([14.5,12.5,2.2],[12.2,8.4,1.6],62);return 1;})();
/* FIRST('snow',7): a winter whose first snow begins at about that hour; FIRST('thaw',7): the same for the thaw */
window.FIRST=(w,h)=>{const T=orbAll().nhome.T,c=LF.get('tst').c;for(let y=0;y<60;y++){VT+=T*.2;VTPH(w==='snow'?.745:.935);if(w==='snow')while(wxReal('nhome',wxN(VT))!=='snow')VT+=20;if(w==='snow')VT=wxB(wxN(VT));if(Math.abs(localHour(c,VT)-h)<1.5){SSN.t=9;return LBL()+' '+localHour(c,VT).toFixed(1);}}return'none';};
/* VTPN(.6,11): a year in which that moment falls at about 11 o'clock (and not in fog). DAY2(i): one and the same year, two pictures a day, 9 and 15 o'clock (New Home: every 2.2 % of the year) */
(()=>{const c=()=>LF.get('tst').c;window.VTPN=(p,h=11,o=1.6)=>{for(let y=0;y<80;y++){VTPH(p);if(Math.abs(localHour(c(),VT)-h)<o&&(typeof wxB!=='function'||wxReal(here(),wxN(VT))!=='fog'))break;}SSN.t=9;return ssnPh(here(),VT).toFixed(3)+' '+localHour(c(),VT).toFixed(1);};
window.DAY2=i=>{if(!i)VTPN(.003,9);else{const D=dayLen(),h=localHour(c(),VT);VT+=((((i%2?15:9)-h)%24+24)%24)/24*D;}SSN.t=9;VS(20,.05);return LBL();};return 1;})();
