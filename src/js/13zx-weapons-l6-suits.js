/* ---------- what the factory-made suits do (ARMORS: run, jump, mel, heavy; the suits: 13zx-tools9b-suits) ---------- */
{
const worn=()=>ARMORS[profile.armor]||null;
{const b0=buffMul;buffMul=function(k){const v=b0(k);if(k!=='speed'&&k!=='jump')return v;const A=worn();return!A?v:k==='jump'?v*(A.jump||1):NEED.run?v*(A.run||1):v;};}
{const h0=WPN.hurt;WPN.hurt=(E,o)=>{const A=worn();if(A&&A.mel&&!o.pw&&!(WPN.W[o.id]||{}).many){/* not what he throws */o.dmg=(o.dmg||1)*A.mel;o.pw=1;}return h0(E,o);};}
/* heavy steps: a thud and a servo every stride, dust where he lands */
{const p=new V3();let d=0,air=0;WPN.L.push(dt=>{const A=worn();if(!A||!A.heavy||!fp||fp.inRocket||fp.dive||fp.swim||fp.sit||fp.board||fp.hs||flight){d=0;air=0;if(fp)p.copy(fp.p);return;}const m=p.distanceTo(fp.p)*R;p.copy(fp.p);const up=fp.y!=null&&fp.y-groundH(fp.p)>.12;if(m>2)return;
 if(up){air+=dt;d=0;return;}const land=air>.25;air=0;d+=m;if(!land&&d<(NEED.run?1.55:1.05))return;d=0;const q=fp.p.clone().normalize().multiplyScalar(R+groundH(fp.p)+.05),k=land?1.6:NEED.run?1.15:1;WPN.snd('impact-deep-hard',{g:.13*k,rate:.72+.08*Math.random()});WPN.snd('mechanical-latch-heavy',{g:.07*k,rate:.80+.10*Math.random(),at:.05});if(waterDist(q.clone().normalize())>0)WPN.bits('puff',q,land?6:2,{spd:1.1*k,size:.11*k,up:.4});if(land)WPN.shake(.45,0);});}
}
