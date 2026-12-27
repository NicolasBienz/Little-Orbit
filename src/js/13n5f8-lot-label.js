/* ---------- the restaurant label in the build belt (13n5f8) ----------
   A card "Restaurant" (Structure, Lots, Management and its room Restaurant): click it, then the lot. RLB.arm = the next lot or floor clicked gets the label (openPop, 13n5f0). */
{const b0=beltList,ic='data:image/svg+xml;utf8,'+encodeURIComponent(RLB.svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" ').replace('<g ','<rect width="28" height="28" fill="#c4483c"/><g '));
beltList=function(){const L=b0(),B=BELT,w=here();if(!(w==='home'||w==='nhome')||!RST_LOT)return L;const c={key:'rlabel',act:'rlabel',name:'Restaurant',price:'Free',sub:'',icon:ic,on:!!RLB.arm};
  if(B.view==='tool')return tool==='lot'?[...L,c]:L;if(B.cat==='structure'){const i=L.findIndex(e=>e&&e.key===(profile.qHouse||CREATIVE?'tool:lot':'tool:roof'));/* until his first house stands the labels wait behind the roof: walls, a door and a roof come first */return[...L.slice(0,i+1),c,...L.slice(i+1)];}
  return B.cat==='manage'&&(!B.room||B.room==='mgfood')?[c,...L]:L;};
const d0=doAct;doAct=function(a){if(a!=='rlabel'){RLB.arm=0;return d0.apply(this,arguments);}const on=!RLB.arm;setTool('pick');RLB.arm=on?1:0;if(on){deselectLot();toast('Click a lot',true);};renderTray();canvas.focus();};
const s0=setTool;setTool=function(t){if(t!=='pick'&&t!=='look')RLB.arm=0;return s0.apply(this,arguments);};}
