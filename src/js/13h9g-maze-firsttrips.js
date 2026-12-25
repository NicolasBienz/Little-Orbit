/* ---------- The Maze: the first trips (13h9g) ----------
   The first two landings are kinder outside: fewer hunters at once, softer blows far from the landing (mzKind, read by mzWild in 13h1); from the third on it's the whole Maze.
   MZRN.S().vs = how many landings (somebody who had already been down before this existed starts at 2, so his next one is the third).
   A bat stands on a crate by the hatch for whoever has no weapon yet; taken once (S().bat). */
{
const V3=THREE.Vector3,PI2=Math.PI/2,S=()=>MZRN.S();let last=null;
const armed=()=>Object.keys(WPN.W).some(k=>profile.res[k]>0)||Object.keys(GUN.L).some(k=>profile.res[k]>0);
mzKind=()=>{const n=S().vs||0;return n<=1?.25:n===2?.5:1;};
MZRN.shape('batbox',K=>{const W=cW(0xa8703c),D=cW(0x7a4c2a);K.box(.98,.50,.62,W,{y:0,b:.03});for(const s of[1,-1]){for(const y of[.02,.38])K.box(1.04,.11,.05,D,{y,z:s*.325,b:.015});for(const x of[-.44,.44])K.box(.11,.50,.05,D,{x,z:s*.332,b:.015});}K.box(.84,.03,.50,bm(BM.fabric,0x8a3a6a),{y:.495,b:.01});});
const m0=MZRN.campMore;MZRN.campMore=C=>{if(m0)m0(C);
 if(last!==state){last=state;const s=S();s.vs=(s.vs==null?((s.best||0)>0||PW.rank('maze')>1?2:0):s.vs)+1;MZRN.save();}
 C.Q.push(()=>{if(S().bat||armed())return;const F=C.pl(.50,7.6),g=C.put('batbox',F),b=WPN.model('cbat',1,0,0),h=new THREE.Group();h.add(b);h.scale.setScalar(1.75);h.rotation.set(-PI2,0,-PI2+.12);h.position.set(-.42,.60,0);g.add(h);C.solid(g,.55,.7);let T;
  T=C.use({p:g.position.clone(),r:2.1,t:'Cartoon bat',use(){if(S().bat)return;S().bat=1;h.visible=false;lootGive({cbat:1});if(T&&T.off)T.off();toast('Cartoon bat · in your bag: <kbd>I</kbd>',true,3600);try{sample('impact-medium-soft',{g:.5,rate:1.6});sample('ck-ding',{g:.4,at:.08});}catch(e){}MZRN.save();}});});};
}
