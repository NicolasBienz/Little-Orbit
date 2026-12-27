/* ---------- Inkwell: other pages, other nights (13s9m) ----------
   Reporter: from the second page on a story may carry one thing of its own, o.z (given in offers, 13s8; the wheel INRN.Z goes on from page to page):
     own  they have a picture of themselves for you: two stars, you may still take a better one · run  they run when they hear “the Blot”: catch them and they talk · rush  another paper is on it: LONG is INRN.RUSH
   Musician: from the third song on there's something about the night (INRJ.tw(), the wheel INRJ.TW goes on from song to song, S.nt):
     lamp  the light flickers: for two bars at a time only what's close can be seen · fast  the drummer's in a hurry: a tenth quicker (and that much less to earn, so a minute pays the same) · fruit  they throw tomatoes at the stave · wish  somebody asked for this tune: the house starts out warm
   Test: INRN.Z / INRJ.TW set to one thing only ---------- */
INRN.Z=[null,'own','run',null,'rush'];INRN.RUSH=3.5*60e3;
INRJ.TW=[null,'lamp','fast','fruit','wish'];INRJ.TN={lamp:'The lamp flickers',fast:'The drummer’s in a hurry',fruit:'Tomatoes',wish:'They asked for this one'};
INRJ.tw=()=>{const n=INR.S().nt||0;return n<2?null:INRJ.TW[(n-2)%INRJ.TW.length];};INRJ.sp=()=>INRJ.tw()==='fast'?1.1:1;
{const S=()=>INR.S(),{S:st,F,K,P}=INRD.kit;
INRN.zOf=(n,i)=>n<1?null:INRN.Z[(n*3+i)%INRN.Z.length];/* three on the list: three different ones */
/* asked for a word: true = he's doing something else first */
INRN.first=(id,talk)=>{const s=S().st;if(!s||!s.z||s.zd||id!==s.x)return false;const nm=INR.nm(id);
 if(s.z==='own'){s.zd=1;if(!s.pic&&s.f!==2)s.pic={n:2,m:'proud'},INRN.keepPic(INRF.uri(id,'proud',256));INR.save();INR.say(id,s.f===2?'!proud You’ll want a picture. It’s my good side. It’s signed.':'!proud Print this one. It’s my good side. I had it made in 1911.',[['“Thank you.”',talk],['“I’d rather take my own.”',()=>{if(s.f!==2)s.pic=null;INR.save();talk();}]]);return true;}
 if(s.z==='run'){s.zd=1;INR.save();return INRW.bolt(id,why=>{INR.say(id,why==='run'?'!worry All right, all right! No pictures of my knees.':'!worry I stopped. My legs didn’t tell me. Ask.',[['“A word for the Blot?”',talk]]);});}return false;};
/* ================= the night on the stave ================= x the canvas, b the beat, px a beat's length; drawn over the notes */
const spl=(x,a,b,r,s)=>{const q=INRC.rnd(s);x.beginPath();for(let i=0;i<=60;i++){const w=i/60*Math.PI*2,l=r*(1+.24*Math.sin(w*7+s)+.13*Math.sin(w*11+s*2));x.lineTo(a+Math.cos(w)*l,b+Math.sin(w)*l*.95);}x.closePath();F(x,K);for(let i=0;i<5;i++){const w=q()*7,d=r*(1.25+q()*.3);x.beginPath();x.arc(a+Math.cos(w)*d,b+Math.sin(w)*d,4+q()*8,0,7);F(x,K);}for(let i=0;i<6;i++){const w=q()*7,d=r*q()*.7;x.save();x.translate(a+Math.cos(w)*d,b+Math.sin(w)*d);x.rotate(w);x.beginPath();x.ellipse(0,0,7,4,0,0,7);F(x,P);x.restore();}};
INRJ.over=(x,b,px,W,X0)=>{const r=INRJ.R,z=r.z;if(!z||b<0)return;const len=r.S.len;
 if(z==='lamp'){/* bars 4-5, 9-10, 14-15 … */const q=b%20,on=q>=14&&q<22&&b<len;if(!on)return;const e=q-14,f=e<.8?(Math.sin(e*42)>0?1:0):e>5.4?(Math.sin(e*42)>0?1:0):1;if(!f||e>=6)return;const a=X0+px*1.5,g=x.createLinearGradient(a-90,0,a+30,0);g.addColorStop(0,'rgba(12,12,14,0)');g.addColorStop(1,'rgba(12,12,14,1)');x.fillStyle=g;x.fillRect(a-90,34,W,188);x.fillStyle=K;x.fillRect(a+28,34,W,188);}
 if(z==='fruit'){const i=Math.floor((b-6)/10),e=(b-6)-i*10;if(i<0||e>4.5||b>len-2)return;if(r.fr!==i){r.fr=i;try{sample('pop-large-in',{g:.5,rate:.55});sample('foley-paper-slide',{g:.4,rate:.8});}catch(q){}}const q=INRC.rnd(i*7+r.S.bpm),a=X0+px*(1.1+q()*1.6),y=84+q()*88,k=Math.min(1,e*7);x.globalAlpha=e>3.7?1-(e-3.7)/.8:1;const dn=e*9;for(let j=0;j<3;j++){const v=a-34+j*30;x.lineWidth=11;x.strokeStyle=K;x.lineCap='round';x.beginPath();x.moveTo(v,y);x.lineTo(v,y+44+dn*(.7+j*.35));x.stroke();}spl(x,a,y,54*k,i+3);x.globalAlpha=1;x.lineCap='butt';}};
}
