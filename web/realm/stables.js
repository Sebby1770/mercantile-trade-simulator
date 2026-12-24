import * as T from '../vendor/three.module.js';
import {horseModel,animateHorse} from './mount.js';
import {disposeModel} from './models.js';

// Paint the same models used on the road. Cache only the finished 2D images,
// so revisiting the stable never creates another renderer or animation loop.
const portraits=new Map();
const coats=['chestnut','dapple','midnight','celestial'];
const width=640,height=320;

function portraitsForStable() {
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setSize(width,height,false);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.11;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-2.57,2.57,1.285,-1.285,.1,30);
  camera.position.set(5.8,1.718,-1.832);
  camera.lookAt(0,1.171,-.089);
  scene.add(new T.HemisphereLight(0xf4edff,0xb17a61,1.72));
  for(const [color,intensity,x,y,z] of [[0xffe5c1,3.37,3,5,-3],[0x96cfff,1.84,3,1,4],[0xffda91,5.4,-2,3,.7]]){
    const light=new T.DirectionalLight(color,intensity);
    light.position.set(x,y,z);scene.add(light);
  }
  try{
    for(const [i,coat] of coats.entries()){
      const g=horseModel(coat);
      // Leave space for Aster’s swept horns while keeping the hooves on the shadow.
      camera.zoom=coat==='celestial'?.91:1;
      camera.position.y=coat==='celestial'?1.806:1.718;
      camera.updateProjectionMatrix();
      scene.add(g);
      const {legs,head,neck,tail}=g.userData;
      animateHorse(g,[.23,2.14,4.51,1.46][i]);
      head.rotation.y=-.201;
      neck.rotation.y=-.069;
      tail.rotation.x=-.145-.065*i;
      for(const {leg,s,front} of legs)leg.position.z+=s*(front?.124:.107);
      renderer.render(scene,camera);
      const picture=document.createElement('canvas');
      picture.width=width;picture.height=height;
      const ctx=picture.getContext('2d');
      ctx.save();
      ctx.translate(width*.496,height*.952);ctx.scale(1,.071);
      const shadow=ctx.createRadialGradient(0,0,0,0,0,width*.31);
      shadow.addColorStop(0,'rgba(0,0,0,.46)');shadow.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=shadow;ctx.fillRect(-width/2,-height/2,width,height);ctx.restore();
      ctx.drawImage(renderer.domElement,0,0);
      portraits.set(coat,picture);
      disposeModel(g);
    }
  }finally{
    renderer.dispose();
    renderer.forceContextLoss();
  }
}

export function renderStable(){
  const slots=document.querySelectorAll('canvas[data-horse]');
  if(!slots.length)return;
  if(!portraits.size)portraitsForStable();
  for(const canvas of slots){
    const picture=portraits.get(canvas.dataset.horse);
    if(!picture)continue;
    canvas.width=width;canvas.height=height;
    canvas.getContext('2d').drawImage(picture,0,0);
  }
}
