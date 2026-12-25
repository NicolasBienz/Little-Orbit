/* ---------- a moment for the one who dares (13i9c) ----------
   He never pauses by himself, so the last eyes went to whoever had the most health. Now skill makes a moment to climb in:
   - PARRY: the guard (right button held with a melee weapon, 13zx-weapons-d-guard) counts against his hands too. Raised just before the blow it's a parry: no harm, the hand flies back and he's dizzy for BOPN.PARRY s (another within BOPN.WAIT s: 1 s, so nobody keeps him dizzy for good). Raised earlier it's only a block (part of the harm, stamina).
   - A CLOSE MISS: a slam or a clap that lands within BOPN.NEAR m of you sticks in the floor for BOPN.MISS s while he tugs at it (h.a.stk; its back is a step up), and he's dizzy that long. Only when he is furious (from the fifth eye: BOPN.FROM), once in BOPN.WAIT s.
   Dizzy (BOSS.dizzy, seconds left): his eyes roll, stars go round his head, no new blow starts and those not yet close turn back. The slaps of the song go on. ---------- */
var BOPN={PARRY:3,MISS:2.4,NEAR:1.5,FROM:5,WAIT:9,next:0,pT:0,star:0,n:0,p:0};
function bhDizzy(secs,h){const B=BOSS;if(B.dead||B.koT||B.grab)return;B.dizzy=Math.max(B.dizzy||0,secs);BOPN.star=0;for(const o of B.hands){const a=o.a;if(!a||o===h||a.k==='beat'||a.k==='grab')continue;if(!a.set)o.a=null;else if(a.Tb-BEAT.t>.55)bhHome(o);}
  try{busIn('foe',()=>{ctone([[0,520],[.18,300],[.36,460],[.54,250],[.75,380],[1.0,170]],{type:'triangle',g:.09,vib:[9,18]});sample('impact-medium-soft',{g:.5,rate:.7});});}catch(e){}}
/* by = how far outside the blow you stood */
function bhOpenMiss(h,a,by){const B=BOSS,O=BOPN;if(B.dead||B.grab||B.mode!=='fight'||a.up||by>O.NEAR||B.t<O.next&&O.next-B.t<30||B.inv>0||a.k===4||B.eyes.reduce((n,e)=>n+(e.shut?1:0),0)<O.FROM)return;const me=bhMe();if(!me||me.y>3)return;
  O.next=B.t+O.WAIT;O.n++;for(const o of a.pr?B.hands.filter(q=>q.a&&q.a.pr===a.pr):[h]){o.a.stk=1;o.a.hold=O.MISS;}bhDizzy(O.MISS,h);WPN.word(bossLocalToWorld(bhP(a.x,2.6,a.z,_bhA)),'STUCK!','crit');}
{const h0=bhHurt;bhHurt=function(a,x,z,dmg,v,vy){const B=BOSS;if(!bhMe()||B.dead||B.koT||B.inv>0)return h0(a,x,z,dmg,v,vy);const r=GRD.meet?GRD.meet():0;if(!r){if(!profile.grdH&&WPN.W[heldItem()]){profile.grdH=1;toast('Hold <kbd class="rc" aria-label="Right click"></kbd> to guard · just before the blow: a parry',true,6000);}return h0(a,x,z,dmg,v,vy);}
  if(r===1){GRD.pass=1;try{return h0(a,x,z,dmg,v*.5,vy*.5);}finally{GRD.pass=0;}}
  B.inv=1;B.shake=Math.max(B.shake,.6);BOPN.p++;const h=B.hands.find(o=>o.a===a);bhDizzy(B.t<BOPN.pT&&BOPN.pT-B.t<30?1:BOPN.PARRY,h);BOPN.pT=Math.max(B.t+BOPN.WAIT,BOPN.pT-B.t<30?BOPN.pT:0);for(const o of B.hands)if(o.a&&(o.a===a||a.pr&&o.a.pr===a.pr)&&o.a.k!=='beat')bhHome(o,.7);};}
{const t0=bossTick;bossTick=function(dt){const B=BOSS;if(B.dizzy>0){B.dizzy=B.mode==='fight'&&!B.dead&&!B.koT?Math.max(0,B.dizzy-dt):0;B.atkT=Math.max(B.atkT||0,B.dizzy+.25);
    if(B.g&&(BOPN.star-=dt)<=0&&B.dizzy>.3){BOPN.star=.11;const w=B.t*3.4;for(const o of[0,1.257,2.513,3.77,5.027])WPN.bits('star',bossLocalToWorld(_bhA.set(Math.sin(w+o)*7.5,BOSS_HC+8.2+.5*Math.sin(w*2+o),Math.cos(w+o)*7.5)),1,{size:1.5,g:0,spd:0,life:.34});}}
  return t0(dt);};}
