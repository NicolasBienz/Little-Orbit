/* ---------- table tennis: the ball and the rules ---------- (what all games share: 13zy-game-0core; tables and play: 13zy-game-3pong1)
   PNG = measures in the table's own metres: x along it (seat 0 stands at -x, seat 1 at +x), z across, y up; hl hw half its size, y its top, net the net's height over it, r the ball. G is soft (a ball here takes its time), the spin s pulls the ball down (s > 0 topspin) or carries it (s < 0 slice).
   b = {p:[x,y,z], v:[…], s, by who hit it, srv 1 = a serve, own (bounced on his own side), opp (bounced on the other side), nt it was in the net, dead null | {w who gets the point, y 1 net 2 out 3 missed}}. PNG.step(b,dt,ev) moves it on.
   PNG.shot(…) finds the way to a spot on the other half, over the net; PNG.serve the same with a bounce on his own half; PNG.meet(b) says when and where the other one can reach it → {t,p} or null (it will be out).
   Timing makes the shot: q = 1 when hit at the right moment, 0 at the edge of PNG.win seconds. Less q = slower, off to the side, into the net after a slice, too long after topspin. Test: node tools/games/pong.mjs. */
var PNG={hl:1.015,hw:.565,y:.56,net:.115,r:.024,G:6.6,MG:3.0,E:.87,win:.17};
{const P=PNG,{hl,hw,y:Y,r,G,MG}=P,top=Y+r;
P.ball=(p,v,s,by,srv=0)=>({p:p.slice(),v:v.slice(),s,by,srv,own:0,opp:0,nt:0,dead:null});
P.step=(b,dt,ev)=>{const p=b.p,v=b.v;let n=Math.max(1,Math.ceil(dt/.004));const h=dt/n;while(n--){const x0=p[0];v[1]-=(G+(p[1]>.1?MG*b.s:0))*h;p[0]+=v[0]*h;p[1]+=v[1]*h;p[2]+=v[2]*h;const ax=Math.abs(p[0]),az=Math.abs(p[2]);
  if(x0*p[0]<=0&&x0!==p[0]&&az<hw+.10&&p[1]<Y+P.net+r*.4&&p[1]>Y-.02){if(p[1]>Y+P.net-r*.5){/* touches the top and crawls over */v[0]*=.62;v[1]=Math.max(v[1],.35);if(ev)ev('net',.5);}else{p[0]=x0;v[0]*=-.10;v[2]*=.25;v[1]*=.3;b.s=0;b.nt=1;if(ev)ev('net',1);}}
  if(v[1]<0&&p[1]<top&&p[1]>top-.06&&ax<hl+.012&&az<hw+.012){p[1]=top;const hit=-v[1];v[1]=hit*P.E*(1-.10*Math.max(0,b.s));v[0]*=b.s>0?1+.10*b.s:1+.24*b.s;b.s*=.5;if(ev)ev('table',Math.min(1,hit/2.2));if(!b.dead){const side=p[0]<0?0:1,me=side===b.by;if(me){if(b.srv&&!b.own&&!b.nt)b.own=1;else b.dead={w:1-b.by,y:b.nt?1:2};}else if(b.srv&&!b.own)b.dead={w:1-b.by,y:2};else if(++b.opp>1)b.dead={w:b.by,y:3};}}
  if(p[1]<r){p[1]=r;if(v[1]<-.35){if(ev)ev('floor',Math.min(1,-v[1]/2.5));v[1]*=-.72;}else v[1]=0;v[0]*=.86;v[2]*=.86;b.s=0;}
  if(!b.dead&&(p[1]<.30||ax>hl+1.5))b.dead=b.opp?{w:b.by,y:3}:{w:1-b.by,y:b.nt?1:2};}};
P.copy=b=>({...b,p:b.p.slice(),v:b.v.slice(),dead:null});
/* when the other one can hit it best: when it comes off the end, or on top of its hop when it's short */
P.meet=b0=>{const b=P.copy(b0),f=b.by?-1:1;let t=0,hi=null;for(let i=0;i<700;i++){const o=b.opp;P.step(b,.005);t+=.005;if(b.dead)return hi;if(b.opp&&!o)hi=null;if(b.opp){const x=b.p[0]*f;if(x>=hl+.14&&b.p[1]>Y-.10)return{t,p:b.p.slice()};if(b.v[1]<.0&&x<hl+.14){if(!hi)hi={t,p:b.p.slice()};}}}return hi;};
/* from p to (x,z) on the table in about T seconds with spin s, over the net */
P.way=(p,x,z,T,s)=>{const g=G+MG*s;for(let i=0;i<30;i++){const vx=(x-p[0])/T,vy=(top-p[1]+.5*g*T*T)/T,tn=-p[0]/vx,yn=p[1]+vy*tn-.5*g*tn*tn;if(yn>=Y+P.net+r+.022||p[0]*x>0)return[vx,vy,(z-p[2])/T];T+=.03;}return[(x-p[0])/T,(top-p[1]+.5*g*T*T)/T,(z-p[2])/T];};
/* i hits at p for (x,z) on the other half (x counted from the net, > 0); k 0 drive 1 slice; dt how far off the right moment (- early); si the spin it came with */
P.shot=(i,p,x,z,k,dt,si,R=Math.random)=>{const q=Math.max(0,1-Math.abs(dt)/P.win),e=1-q,f=i?-1:1,pf=Math.abs(dt)<.045,s=k?-.75:.45+.45*q,w=()=>(R()+R()-1);
 /* too early pulls it across, too late lets it slip off */let X=x+si*e*.55+w()*(.05+.16*e),Z=z+f*Math.sign(dt||1)*e*e*.62+w()*(.03+.12*e);X=Math.max(.14,X);const T=(k?.70:.50)+.16*e-(pf?.05:0),v=P.way(p,f*X,Z,T,s);if(si<0&&!k)v[1]-=e*2.0*-si;return{v,s,q,pf};};
/* the serve: first his own half, then the other one */
P.serve=(i,p,x,z,k,dt,R=Math.random)=>{const q=Math.max(0,1-Math.abs(dt)/P.win),e=1-q,f=i?-1:1,px=-f*p[0],xb=.62+.05*R(),d=px-xb,h=p[1]-top,s=k?-.35:.30,sp=s>0?1+.10*s:1+.24*s,E=P.E*(1-.10*Math.max(0,s)),g1=G+MG*s,g2=G+MG*s*.5,X=Math.max(.25,Math.min(.92,x))+e*(R()-.35)*.5,D=X+xb;
 /* down to xb in t, up again: the way after it is sp*vx*2*E*(h/t+g1*t/2)/g2 = D with t = d/vx */let lo=.8,hi=7;const far=vx=>{const t=d/vx;return sp*vx*2*E*(h/t+.5*g1*t)/g2;};for(let n=0;n<26;n++){const m=(lo+hi)/2;if(far(m)<D)lo=m;else hi=m;}const vx=(lo+hi)/2,t=d/vx,vy=-(h/t-.5*g1*t),Z=z+f*Math.sign(dt||1)*e*e*.5,tt=t+D/(sp*vx);return{v:[f*vx,vy,(Z-p[2])/tt],s,q,pf:Math.abs(dt)<.045};};
/* ---- the count ---- {p [,], sv who serves, fs who began, done, st in a row, bs the most in a row} */
P.fresh=(fs=0)=>({p:[0,0],sv:fs,fs,done:-1,st:0,bs:0});
P.point=(g,w,to)=>{g.p[w]++;const[a,b]=g.p,n=a+b,e=to>15?5:2;g.sv=a>=to-1&&b>=to-1?(g.fs+n)%2:(g.fs+Math.floor(n/e))%2;if(g.p[w]>=to&&Math.abs(a-b)>=2)g.done=w;return g;};
/* ---- the computer player ---- */
P.LV=[{er:.118,v:1.9,aim:.24,cut:.10},{er:.092,v:2.5,aim:.36,cut:.22},{er:.070,v:3.1,aim:.45,cut:.30}];
P.think=(i,lv,pz,G0=GAM.gauss)=>{/* where to, how, how well timed; pz = where the other one stands */const L=P.LV[lv],far=pz>0?-1:1,z=lv&&Math.random()<.35+.25*lv?far*(.15+Math.random()*L.aim*.85):(Math.random()*2-1)*L.aim;return{x:.48+Math.random()*.34,z:Math.max(-hw+.10,Math.min(hw-.10,z)),k:Math.random()<L.cut?1:0,dt:G0()*L.er};};
}
