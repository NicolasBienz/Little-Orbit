/* ---------- strip lights on the wall and under the ceiling (13zx-led3; how they are drawn: 13zx-led2, where they hang: 13zx-led2b) ---------- */
{const PI=Math.PI,TAU=PI*2,{V,rr,rod,ball,ell}=SHP,ZW=LST.ZW,YM=LST.YM,both=f=>{f(1);f(-1);};
const put=(K,g,ge)=>K.put(g,ge,K.n,0,0,0,{gr:'u'});
/* the frame a wall style draws in: along x, across y (up), out of the wall z; upright it is turned a quarter */
const wall=(id,name,o)=>({id,name,...o,build(K,L,rec){const shot=LST.shot(rec),up=!shot&&LST.up(L,this),ln=shot?o.pic||.30:LST.ln(rec,L),y=up?YM:o.y,Q=K.grp(K.F,0,y,ZW,0,0,up?PI/2:0),q=K.grp(K.fine,0,y,ZW,0,0,up?PI/2:0),ax=up?2:1;if(shot&&o.shot)return o.shot(K,Q,q,L);o.draw(K,Q,q,ln,L,{shot,up,half:shot?0:LST.half(rec),code:k=>LST.code(k,ax,!shot&&LST.half(rec))});}});
const WALL=[
 /* ---- a rail of aluminium with a milky cover ---- */
 wall('rail','Aluminium rail',{y:2.62,e:[.013,.013],z:.016,s:{h:.05,k:.9},d:{n:'ldneu',a:'bsteel'},fins:[['n','Colour','LED','ldneu'],['a','Rail','MET,PF','bsteel']],draw(K,Q,q,ln,L,o){
   const P=[[-.0125,.0002],[-.0125,.0100],[-.0117,.0108],[-.0104,.0108],[-.0098,.0098],[-.0098,.0060],[.0098,.0060],[.0098,.0098],[.0104,.0108],[.0117,.0108],[.0125,.0100],[.0125,.0002]];K.put(Q,LST.bar(ln,P,0,{ends:1}),K.a,0,0,0,{gr:'h'});
   put(K,Q,LST.bar(ln,LST.flat(.0194,.0062,.0088,9),o.code('milk')));/* the grooves in its sides */both(s=>{for(const z of[.0034,.0066])K.box(q,ln-.002,.0009,.0011,dMat('dark'),0,s*.01245,z,{b:.0002});});}}),
 /* ---- the bare strip ---- */
 wall('tape','LED strip',{y:2.62,e:[.0085,.0085],z:.008,s:{h:.045,k:.95},d:{n:'ldsky'},fins:[['n','Colour','LED','ldsky']],draw(K,Q,q,ln,L,o){put(K,Q,LST.bar(ln,[[-.0083,.0004],[-.0081,.0016],[-.0070,.0030],[-.0045,.0040],[0,.0044],[.0045,.0040],[.0070,.0030],[.0081,.0016],[.0083,.0004]],o.code('tape')));}}),
];
{const it={id:'ledstrip',name:'LED strip',cat:'home',th:'earth',price:120,make:LATER,wall:1};ITEMS.push(it);ITEM_BY.ledstrip=it;RAD.ledstrip=.3;LST.on.add('ledstrip');LST.wall.add('ledstrip');LED.on.set('ledstrip','strip');BROOMS.house.find(r=>r[0]==='lights')[2].push('ledstrip');
 const DI={h:'Across',v:'Upright'},LN={1:'1 m',2:'2 m',3:'3 m',4:'4 m'};
 styled('ledstrip',{styles:WALL.map(s=>({...s,fins:[...s.fins,['ln','Length',LN,'2',1],...(s.hid&&s.hid.includes('di')?[]:[['di','Direction',DI,'h',1]])]})),near:9,
  key:(rec,L)=>{if(LST.shot(rec))return'pic';const st=ITEM_BY.ledstrip.sty.by[L.s];return LST.ln(rec,L).toFixed(3)+(LST.up(L,st)?'v':'h')+LST.half(rec);},
  lamp:(L,rec)=>{const st=ITEM_BY.ledstrip.sty.by[L.s],up=LST.up(L,st),ln=LST.ln(rec,L);return[0xffffff,(st.lm||1)*(.9+.78*ln),4.6+.8*ln,up?1.6:st.y-.12];},
  after(g,rec,L,G){const st=ITEM_BY.ledstrip.sty.by[L.s];if(LST.shot(rec))return;const up=LST.up(L,st),ln=LST.ln(rec,L),y=up?YM:st.y,S={...st.s,y:up?YM:y+(st.s.dy||0),half:LST.half(rec)},lay=r=>LST.beside(r,L,S,ln,up);const o=LST.wash(g,G,L,lay(rec),1);if(o)o.userData.lay=lay;up?LST.pad(g,.15,ln,.05,0,YM,ZW+.03):LST.pad(g,ln,.15,.05,0,y,ZW+.03);},
  changed(key){const k=LST.refit(key);commit();}});}
}
