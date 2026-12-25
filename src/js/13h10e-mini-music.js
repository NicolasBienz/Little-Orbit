/* ---------- The mini bosses' music (13h10e) ----------
   One tune for the whole family (TUNE, 16 bars in C minor, ours), played live on the recorded instruments of 13oh (mNote, sounds/lum-notes.mp3): nothing new to fetch. Everybody has a band of their own (BAND):
     king a march, trombone in front · bones a waltz, bones on the glockenspiel and plucked strings · cook a kitchen polka, clarinet · nest a waddle, bassoon · boxer a boogie, piano.
   {bpm, bar 4|3, t semitones up, vol, p(S) the parts as in MSC (13oh), l:1 = only in the second phase, end: his instrument for the last chords}. MBS.mus: B who plays, MBS.musTick() ten times a second; the second phase is also a little faster.
   It starts with his entrance, stops short with three chords when he falls, and fades when you're out of there. Muffled while the Esc menu is open. The Red Monster's song (13l) is another thing and never plays at the same time. */
{
const TUNE='C5:1 G4:.5 C5:.5 Eb5:1 D5:.5 C5:.5|G4:1.5 Ab4:.5 G4:2|Ab4:1 C5:.5 Eb5:.5 Ab5:1 G5:.5 F5:.5|D5:1.5 Eb5:.5 D5:2|C5:1 G4:.5 C5:.5 Eb5:1 F5:.5 G5:.5|Ab5:1.5 G5:.5 F5:1 C5:1|D5:.5 F5:.5 Ab5:.5 F5:.5 D5:1 F5:1|G5:3 -:1|G5:1 Eb5:.5 G5:.5 Bb5:1.5 G5:.5|F5:1 D5:.5 F5:.5 Bb5:2|Ab5:1 F5:.5 Ab5:.5 C6:1.5 Ab5:.5|G5:1.5 F5:.5 Eb5:2|C5:.5 Eb5:.5 Ab5:1 G5:.5 F5:.5 Eb5:1|F5:.5 G5:.5 Ab5:1 F5:.5 Eb5:.5 C5:1|D5:1 B4:.5 D5:.5 G5:1 F5:1|D5:.5 Eb5:.5 D5:.5 C5:.5 B4:1 G4:1',
 CH='Cm Cm Ab G Cm Fm Ddim G Eb Bb Fm Cm Ab Fm G G7',bars=TUNE.split('|').map(b=>b.split(' ').map(q=>q.split(':')).map(([n,d])=>[n,+d])),str=B=>B.map(b=>b.map(([n,d])=>n+':'+d).join(' ')).join('|');
/* the tune otherwise: in three (what sounds on the first three beats), swung, cut short */
const at=(b,t)=>{let q=0;for(const[n,d]of b){if(t<q+d-1e-6)return[n,q];q+=d;}return['-',0];},
 three=str(bars.map(b=>{const L=[];for(const t of[0,1,2]){const[n,s]=at(b,t),z=L.at(-1);z&&z[2]===s?z[1]+=1:L.push([n,1,s]);}return L;})),
 swing=str(bars.map(b=>{const o=[];let t=0;for(const[n,d]of b){const e=x=>Math.abs(x%1-.5)<.01?Math.floor(x)+.66:x;o.push([n,+(e(t+d)-e(t)).toFixed(2)]);t+=d;}return o;})),
 short=str(bars.map(b=>b.flatMap(([n,d])=>d>1?[[n,.8],['-',+(d-.8).toFixed(2)]]:[[n,d]]))),
 fill=(k,s,z=s)=>Array.from({length:16},(_,i)=>i%k===k-1?z:s).join('|');
const BAND={
 king:{bpm:112,bar:4,vol:1.3,end:['tbn',0],p:[{i:'tbn',o:-1,v:1.25,n:short},{i:'hrn',o:-1,v:.8,n:TUNE},{i:'pzb',p:'oom',v:.9},{i:'bsn',p:'pah',v:.55},{i:'tim',v:.8,n:fill(4,'C3:1 -:1 G2:1 -:1','G2:1 -:1 G2:.5 G2:.5 G2:.5 G2:.5')},{i:'snr',v:.8,n:fill(2,'-:1 C4:1 -:1 C4:1','-:1 C4:1 -:.5 C4:.5 C4:1')},
   {i:'trm',v:1.1,l:1,p:'pad'},{i:'tub',v:.7,l:1,o:1,p:'root'},{i:'bdr',v:.9,l:1,n:fill(1,'C4:1 C4:1 C4:1 C4:1')},{i:'tbn',p:'stab',v:.6,l:1}]},
 bones:{bpm:186,bar:3,t:2,vol:1.25,end:['glk',12],p:[{i:'glk',o:1,v:1.5,n:three},{i:'pzv',v:1.1,n:three},{i:'pzb',p:'oom',v:.95},{i:'pzv',p:'pah',v:.6},{i:'spc',v:.45,n:fill(2,'-:1 C4:1 C4:1','-:1 C4:1 -:1')},{i:'vcl',p:'root',v:.6},
   {i:'vln',v:2.8,l:1,n:three},{i:'trm',o:0,p:'pad',v:.8,l:1},{i:'bdr',v:.9,l:1,n:fill(1,'C4:3')},{i:'snr',v:.55,l:1,n:fill(2,'-:1 C4:1 C4:1','-:1 C4:.5 C4:.5 C4:1')}]},
 cook:{bpm:138,bar:4,t:-3,vol:1.35,end:['clr',0],p:[{i:'clr',v:1.5,n:TUNE},{i:'bsn',p:'oom',v:1},{i:'pzv',p:'pah',v:.8},{i:'pzb',p:'root',v:.7},{i:'tri',v:2,n:fill(1,'-:1 C4:1 -:1 C4:1')},{i:'snr',v:.45,n:fill(4,'-:1.5 C4:.5 -:1.5 C4:.5','C4:.5 C4:.5 -:.5 C4:.5 C4:.5 C4:.5 C4:1')},
   {i:'flt',o:1,v:1,l:1,n:TUNE},{i:'spc',p:'ost',v:.7,l:1},{i:'cym',v:.5,l:1,n:fill(4,'C4:4')},{i:'bdr',v:.8,l:1,n:fill(1,'C4:2 C4:2')}]},
 nest:{bpm:98,bar:4,t:-2,vol:1.3,end:['bsn',-12],p:[{i:'bsn',o:-1,v:1.05,n:short},{i:'tbn',p:'oom',v:1.4},{i:'spc',p:'pah',v:.7},{i:'pzb',p:'oom',v:.7},{i:'bdr',v:.9,n:fill(1,'C4:2 C4:2')},{i:'clr',o:-1,v:.6,n:TUNE},
   {i:'pzv',p:'twinkle',v:1.1,l:1},{i:'flt',p:'twinkle',o:1,v:1.1,l:1},{i:'vcl',p:'ost',v:1.7,l:1},{i:'tim',v:.7,l:1,n:fill(1,'C3:1 -:.5 C3:.5 G2:1 -:1')}]},
 boxer:{bpm:156,bar:4,t:0,vol:1.15,end:['pno',0],p:[{i:'pno',v:.72,n:swing},{i:'pno',o:-1,v:.45,n:swing},{i:'pzb',v:1,p:'oom'},{i:'pzb',v:.7,n:fill(1,'-:1 $:1 -:1 $:1')},{i:'snr',v:1.3,n:fill(4,'-:1 C4:1 -:1 C4:1','-:1 C4:1 -:.66 C4:.34 C4:1')},{i:'pno',o:0,p:'pah',v:.35},
   {i:'hrn',o:-1,v:1.1,l:1,n:swing},{i:'tbn',p:'stab',v:.7,l:1},{i:'cym',v:.35,l:1,n:fill(2,'C4:2 C4:2')},{i:'bdr',v:.9,l:1,n:fill(1,'C4:1 C4:1 C4:1 C4:1')}]}};
MBS.BAND=BAND;const M=MBS.mus={B:null,S:null,ph:0};
const score=id=>{const k='mbs-'+id,U=BAND[id];if(U&&!MSC[k]){U.ch=CH;MSC[k]=U;}return k;};
const stop=(f)=>{const S=M.S,A=actx;M.S=null;M.B=null;if(!S||!A)return;S.g.gain.setTargetAtTime(0,A.currentTime,f);setTimeout(()=>{try{S.g.disconnect();S.lp.disconnect();S.q.disconnect();}catch(e){}},f*6000+3500);};
/* the last bar: the band breaks off, his instrument runs up and everybody lands on the major chord */
const last=(B,S)=>{const A=actx,U=BAND[B.id],[i,o]=U.end,t=A.currentTime+.34,sp=.17,k=60+(U.t||0)+o,g=A.createGain();g.gain.value=1;g.connect(S.lp);S.g.gain.setTargetAtTime(0,A.currentTime,.05);const n=(a,m,b,d,v)=>mNote(a,m,{t:t+b*sp,d,v,to:g});
 [7,8,11,12].forEach((q,j)=>n(i,k+q-12,j*.8,.2,1.2));n('snr',60,0,.3,.8);n('snr',60,1.6,.3,.7);for(const b of[4.2,6.2]){for(const m of[0,4,7,12])n('trm',60+(U.t||0)+m,b,b>5?1.7:.2,1.3);n(i,k+(b>5?0:-1),b,b>5?1.5:.2,1.4);n('tim',b>5?48:43,b,1,1);n('pzb',36+(U.t||0),b,1,1);}n('cym',60,6.2,2,.8);n('tub',72+(U.t||0),6.2,2,.8);
 setTimeout(()=>{try{S.g.disconnect();g.disconnect();S.lp.disconnect();S.q.disconnect();}catch(e){}},7000);M.S=null;M.B=null;};
MBS.musTick=()=>{const A=actx,on=A&&A.state==='running'&&SET.vol&&SET.music;let B=M.B;
 if(B&&(B.hp<=0||!state||!state.maze||!MBS.live.includes(B)||!on||VIT.down||B.dist()>46)){if(B.hp<=0&&M.S&&on&&state&&state.maze&&MBS.live.includes(B)){last(B,M.S);B.sung=1;}else stop(.35);B=null;}
 if(!on||!state||!state.maze)return;if(!B){B=M.S?null:MBS.live.find(b=>b.on&&b.bar&&b.hp>0&&!b.sung&&BAND[b.id]&&fp&&!VIT.down&&b.dist()<38);if(!B||bossFight())return;M.B=B;}
 if(!M.S){if(!smpLoad('lum-notes'))return;if(B.id==='boxer'&&!INST.pno.s.map(q=>smpLoad(q[0])).every(Boolean))return;const g=A.createGain(),lp=A.createBiquadFilter(),q=A.createDynamicsCompressor();lp.type='lowpass';lp.frequency.value=20000;q.threshold.value=-14;q.ratio.value=5;q.knee.value=8;q.attack.value=.006;q.release.value=.2;g.gain.value=1;g.connect(lp);lp.connect(q);const v=q;const w=A.createGain();w.gain.value=BAND[B.id].vol;v.connect(w);w.connect(musGain);
   M.S={g,lp,q:w,i:0,at:A.currentTime+.25,L:{},sp:0,mu:0};}
 const S=M.S,U=BAND[B.id],N=mNotes(score(B.id)),now=A.currentTime,sp=60/U.bpm/(B.ph?1.07:1);if(S.sp&&S.sp!==sp)S.at=now-(now-S.at)/S.sp*sp;S.sp=sp;if(S.at+N[S.i][0]*sp<now-1)S.at=now+.05-N[S.i][0]*sp;
 const mu=!$('menuWrap').hidden;if(mu!==S.mu){S.mu=mu;S.lp.frequency.setTargetAtTime(mu?620:20000,now,.12);S.g.gain.setTargetAtTime(mu?.6:1,now,.12);}
 for(let q=0;q<200;q++){const n=N[S.i],t=S.at+n[0]*sp;if(t>now+.4)break;const l=n[5];let L=S.L[l];if(!L){L=S.L[l]=A.createGain();L.gain.value=l?0:1;L.connect(S.g);}if(!l||B.ph)mNote(n[1],n[2],{t:t+Math.random()*.008,d:n[3]*sp,v:n[4]*(.92+.14*Math.random()),to:L});if(++S.i>=N.length){S.i=0;S.at+=U.len*sp;}}
 if(S.L[1])S.L[1].gain.setTargetAtTime(B.ph?1:0,now,.5);};
setInterval(()=>{if(M.B||M.S||MBS.live.length)try{MBS.musTick();}catch(e){if(!M.err){M.err=1;console.error(e);}}},100);
MBS.musOff=()=>{if(M.S)stop(.4);M.B=null;};
}
