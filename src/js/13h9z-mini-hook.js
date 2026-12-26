/* The mini bosses and mimics (13h10a, b, c: read those) sort before the maze's own files, so what has to hang on them is done here. */
{if(!MBS.hook){MBS.hook=1;const f=mazeTick;mazeTick=dt=>{f(dt);if(state&&state.maze)MBS.tick(dt);};const j0=MZRN.jobs;MZRN.jobs=L=>{if(j0)j0(L);MBS.jobs(L);};}}
/* the Depths' mimic (it was a disguised monster): a real one now, big ones from the fifth floor, a golden one now and then */
/* chests with teeth: health of the chosen level (13h0) */{const m0=MBS.mimic;MBS.mimic=o=>{const M=m0(o);M.max=M.hp=Math.round(mzHp(M.hp));return M;};}
{const ON=[];MZRN.mimic=(c,F)=>{const d=MZRD.F.d,gold=Math.random()<.08,big=!gold&&d>=5&&Math.random()<.35,W=MZRN.fr(c),G=mzGrid(),s=[0,1,2,3].find(s=>F.open.has(mzEdge(c,G.nb[c*4+s]))),a=s!=null?MZRN.yaw(W,MZRN.side(c,s).z):0,q=new THREE.Object3D();MZRN.set(q,W,0,0,0,a);
  const M=MBS.mimic({p:q.position.clone(),f:new THREE.Vector3(0,0,1).applyQuaternion(q.quaternion),g:MZRD.g,big,gold,hp:(big?30:gold?20:14)*(1+.11*(d-1))}),S={g:M.g,r:.6,h:1};M.lv=1;MZRN.solids.push(S);const th=MZRN.add({p:M.g.position,r:2.2,t:()=>M.asleep?'Open':'',use(){th.off();M.wake();}});ON.push(M);let paid=0;
  MZRN.live().push({g:q,always:1,tick(dt){if(M.gone)return;if(!M.asleep&&!M.w0){M.w0=1;th.off();}M.tick(dt);if(M.dead&&!paid){paid=1;const p=M.wp(0,.8,0);MZRN.count('mimics');MZRN.give(MZRN.loot(d,M.big||M.gold?2:1),p);if(MZRN.seenMon)MZRN.seenMon('mimic');}}});return M;};
 const o0=MZRN.roomsOff;MZRN.roomsOff=()=>{for(const M of ON)if(!M.gone)M.remove();ON.length=0;o0();};}
