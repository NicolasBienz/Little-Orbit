/* ---------- the way out of the rocket: 30 s inside it on Provisional Home (awake, no film, no talk) and a message tells you, once each time you're in (the user's wish) ---------- */
var RWT={t:0,said:0};
RWT.tick=dt=>{if(!fp||!fp.inRocket||CREATIVE||flight||here()!=='home'){RWT.t=RWT.said=0;return;}if(RWT.said||CIN.on||dlg||document.hidden)return;if((RWT.t+=dt)<30)return;RWT.said=1;toast('You can leave the rocket through the rocket’s window',true,6000);};
