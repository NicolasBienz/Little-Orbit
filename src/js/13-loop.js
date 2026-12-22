/* ---------- loop ---------- */
applyLevel();rebuild();commit();renderTray();renderLevel();setTimeout(startTitle,300);
const clock=new THREE.Clock();
function frame(){
  if(document.body.classList.contains('quit')){clock.getDelta();requestAnimationFrame(frame);return;}   /* quit: nothing runs or draws */
  devTopUp();caveSync();
  hexG.visible=!!SET.hex&&!fp&&!intro;
  const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime,sp=(cam.dist*.9+10)*dt/R;swingStep(dt);if(state&&!state.grid&&(!window.modelsPending||t>20))try{gridMigrateNow();}catch(e){state.grid=1;console.warn(e);}wallCutStep(dt);debrisTick(dt);galCheck();hingeTick(dt);if(typeof monkeyUpdate==='function')monkeyUpdate(dt);try{diaryTick(dt);}catch(e){}if(typeof alienTunes==='function')alienTunes(dt);fineG.visible=(!!SET.hex||(tool==='item'&&!!hover&&!hover.free))&&!fp;/* also while you place something on a lot */objIconsTick();popCamCheck();cityTick(dt);markerTick(t);wgTick(dt);/* the fine floor grid shows with G, in the builder */
  const fw=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
  const st=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
  lotCamTick(dt);lotMarkTick(dt);if(fp){if(!fp.roll&&!ALS&&!lotCamWalk(dt,ZEN.k?0:fw,ZEN.k?0:st))fpStep(dt,ZEN.k?0:fw,ZEN.k?0:st);if(fp.inRocket)riStep(dt,fw,st);if(keys.has('KeyQ')&&!ZEN.k)fpLook(-300*dt,0);}
  else if(!intro){if(fw||st)camMove(fw*sp,st*sp);
  if(keys.has('KeyQ'))cam.t.applyAxisAngle(cam.f,1.6*dt);if(keys.has('KeyE'))cam.t.applyAxisAngle(cam.f,-1.6*dt);}
  if(flyTo&&!fp&&!intro){const a=cam.f.angleTo(flyTo);if(a<.002)flyTo=null;else{const ax=new V3().crossVectors(cam.f,flyTo).normalize(),q=new THREE.Quaternion().setFromAxisAngle(ax,Math.min(a,a*6*dt+.001));cam.f.applyQuaternion(q);cam.t.applyQuaternion(q);cam.t.addScaledVector(cam.f,-cam.t.dot(cam.f)).normalize();}}
  planetMat.uniforms.uTime.value=t;friendStep(dt);try{marmotTick(dt);}catch(e){if(!window._mmErr){window._mmErr=1;console.error(e);}}try{mineTick(dt);}catch(e){if(!window._mwErr){window._mwErr=1;console.error(e);}}try{spartaTick(dt);}catch(e){if(!window._spErr){window._spErr=1;console.error(e);}}try{mazeTick(dt);}catch(e){if(!window._mzErr){window._mzErr=1;console.error(e);}}zenTick(dt);try{jbTick();}catch(e){}updateCamera(dt);camBlendApply(Math.min(dt,.05));wallSelTick(t);if(AXE.shake>.002&&fp){camera.rotateX((Math.random()-.5)*AXE.shake);camera.rotateZ((Math.random()-.5)*AXE.shake*.6);}updateHover();updateBpTip(dt);leafUpdate(dt);avatarUpdate(dt);if(fp&&!$('pins').hidden&&(t*4|0)!==(frame.pt|0)){frame.pt=t*4;document.querySelectorAll('#pinsList .pinRow').forEach(r=>{const q=pinList().find(x=>x.id===r.dataset.id),el=r.querySelector('.pinDist');if(q&&el)el.textContent=distTxt(R*fp.p.angleTo(new V3(...q.p)));});}alienUpdate(dt,t);fishUpdate(dt,t);spearUpdate(dt);updateSky(t);
  for(const o of anims)o.userData.anim(t);
  pinG.visible=!fp;{const sk=$('skills');/* the skill tree covers the whole screen: no need to draw the world behind it */if(!sk||sk.hidden){try{lightTick(dt);}catch(e){if(!window._litErr){window._litErr=1;console.error(e);}}composer.render();riPass();}}invMapFrame();if(fp&&!fp.tp&&!ZEN.k&&vmCam.children.some(g=>g.visible)){vmCam.aspect=camera.aspect;vmCam.updateProjectionMatrix();invaVMProj();const ac=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();vmRenderPass();renderer.autoClear=ac;toolOutlinePass();invaVMDone();}renderMap();updatePinHud();alienBubble();requestAnimationFrame(frame);
}
