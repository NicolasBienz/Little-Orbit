var MNR={lk:0,L:null,flick:1};
const MN_LAMP=[9,12,15,19,24];
function mnLampAt(o){o.w.copy(fp.p).multiplyScalar(R+fp.y+1.75).addScaledVector(camera.getWorldDirection(_dge),fp.tp?.9:.5);}
{const p0=potLamps;potLamps=function(cp,list){p0(cp,list);if(!MN.on||!fp||!(MNR.lk>.03))return;const o=MNR.L||(MNR.L={w:new THREE.Vector3(),d:0,L:[0xffedd0,4,9,0],k:'mn-head'}),i=Math.min(4,mnUp('lamp'));mnLampAt(o);o.L[2]=MN_LAMP[i]*(1+.12*MNR.lk);o.L[1]=(4.6+i*.9)*MNR.lk*MNR.flick;list.push(o);};}
MN_TICK.push(function mnLampT(dt){MNR.lk+=((MW.inT&&fp&&!fp.inRocket?MW.deep:0)-MNR.lk)*Math.min(1,dt*2.5);if(MNR.L&&fp)mnLampAt(MNR.L);});
