import * as T from '../vendor/three.module.js';
import {makeHero} from './heroes.js';
import {disposeModel} from './models.js';
import {beam,orb,gem,hoop,joint,sides,batchRig} from './sculpt.js';
import {shipwright,quarterdeck,wheelY,wheelZ,brass} from './sailboat-hull.js';
import {lateen} from './lateen.js';
import {createWake} from './sailboat-wake.js';
import {seaLevel as water} from './coast.js';

const {clamp,damp}=T.MathUtils;
const cloaks={human:0xe3413b,elf:0x2aa279,wizard:0x9551cd,ogre:0xab4832};

function helmsman(parent,id){
  const hero=makeHero(id,new T.Group());
  const {arms,legs,weapon,spell,head}=hero.userData;
  for(const prop of [weapon,spell,hero.getObjectByName('sunshield'),hero.getObjectByName('quiver')]){
    if(prop)disposeModel(prop);
  }
  delete hero.userData.weapon;
  delete hero.userData.spell;
  hero.scale.setScalar(id==='ogre'?1.024:1);
  hero.position.set(0,quarterdeck,1.491);
  hero.rotation.y=Math.PI;
  parent.add(hero);
  // Gold braid and a compass clasp sit over the folds of the travelling cape.
  const cape=joint(hero,'sea-cloak',0,.834,-.423);
  cape.rotation.x=.238;
  if(id==='ogre')cape.scale.x=1.312;
  hoop(cape,brass,0,0,0,.141,.009);
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    gem(cape,brass,Math.sin(a)*.136,Math.cos(a)*.136,-.01,.041,j%2?.073:.137,.014).rotation.z=-a;
  }
  gem(cape,cloaks[id],0,0,-.011,.122,.158,.028);
  gem(cape,brass,0,0,-.035,.067,.098,.026);
  for(const s of sides){
    const mid=[s*.319,0,.04];
    beam(cape,brass,[s*.278,.463,.088],mid,.013);
    beam(cape,brass,mid,[s*.394,-.462,.095],.013);
    gem(cape,brass,s*.394,-.46,.095,.033,.049,.018);
  }
  batchRig(cape);
  const collar=joint(hero,'collar',0,1.39,-.149);
  collar.scale.x=id==='ogre'?1.43:1;
  orb(collar,cloaks[id],0,0,0,.316,.098,.117);
  gem(collar,brass,0,-.029,-.109,.067,.077,.024);
  batchRig(collar);
  // The chase camera sees the back of the helm, braid or cowl.
  if(id==='human'){
    for(let i=0;i<3;i++){
      const y=-.071+.071*i;
      orb(head,i===0?0x547591:0xabc2d4,0,y,-.108,.23,.076,.146);
      for(const s of sides)beam(head,brass,[s*.19,y,-.197],[0,y-.027,-.257],.011);
    }
  }else if(id==='elf'){
    for(let j=0;j<6;j++)orb(head,j%2?0xecbd69:0xffefb9,(j%2?.032:-.032),-.025-j*.061,-.237,.073,.074,.071);
    orb(head,brass,0,-.361,-.242,.068,.036,.071);
    gem(head,0xffdd99,0,-.439,-.251,.049,.093,.051);
  }else{
    const grey=id==='wizard';
    for(let j=-3;j<=3;j++){
      orb(head,grey?(j%2?0xc7ccda:0xe5e7f1):0x2d2838,j*.047,-.036,-.17+Math.abs(j)*.017,.061,grey?.166:.123,.063);
    }
  }
  batchRig(head);
  const home=new T.Vector3(),target=new T.Vector3();
  const grips=arms.map((arm,i)=>{
    legs[i].rotation.z=sides[i]*.169;
    legs[i].position.z=sides[i]*.081;
    return joint(arm,'wheel-grip',0,-.594,.129);
  });
  function steer(angle,t,drive,motion){
    const scale=hero.scale.y;
    head.rotation.y=angle*.566+motion*Math.sin(t*.82)*.091;
    head.rotation.x=.026+motion*Math.sin(t*1.32)*.046;
    cape.rotation.x=.238+motion*.036*drive*Math.sin(t*3.04);
    for(let i=0;i<2;i++){
      const s=sides[i],arm=arms[i],hand=grips[i].position;
      // The wheel is in hull space. Solve each wrist on its own handle in
      // hero space, allowing for the half-turn and the ogre's wider stance.
      target.set(s*.34*Math.cos(angle)/scale,(wheelY-quarterdeck-s*.34*Math.sin(angle))/scale,
        (hero.position.z-wheelZ)/scale).sub(arm.position);
      arm.scale.y=Math.sqrt(target.lengthSq()-hand.z*hand.z)/-hand.y;
      home.copy(hand).multiply(arm.scale).normalize();
      arm.quaternion.setFromUnitVectors(home,target.normalize());
    }
  }
  return {hero,steer};
}

export function createSailboat(scene){
  const root=joint(scene,'sailboat'),wake=createWake(scene,water);
  root.visible=false;root.position.y=water;
  let frame,steering,sails,captain,heroId,level,disposed=false;
  let drive=0,helm=0;
  function refit(tier){
    if(frame){sails.dispose();disposeModel(frame);}
    captain=null;heroId=null;level=tier;
    frame=joint(root,'trader-'+tier);
    steering=shipwright(frame,tier);
    sails=lateen(frame,tier);
  }
  function update(dt,{x,z,yaw,speed=0,turn=0,time=0,archetype=null,tier=0,reducedMotion=false}){
    if(disposed)return;
    if(level!==tier)refit(tier);
    const id=Object.hasOwn(cloaks,archetype)?archetype:null;
    if(id&&id!==heroId){
      if(captain)disposeModel(captain.hero);
      captain=helmsman(frame,id);
      heroId=id;
    }
    const steer=clamp(turn,-1,1),pace=clamp(Math.abs(speed)/13,0,1);
    helm=root.visible?damp(helm,steer,6.8,dt):steer;
    drive=root.visible?damp(drive,pace,6,dt):pace;
    root.visible=true;
    root.position.set(x,water,z);
    root.rotation.y=yaw;
    const motion=reducedMotion?.12:1;
    const swell=Math.sin(time*1.927)+.38*Math.sin(time*3.924);
    frame.position.y=motion*((.035+.011*drive)*swell+.022*drive);
    frame.rotation.x=motion*(.027*swell+.038*drive+.017*drive*Math.sin(time*5.01));
    frame.rotation.z=motion*(.039*Math.sin(time*1.567)+.024*Math.sin(time*2.41)-.146*helm*drive-.041*drive);
    // A starboard turn rotates the wheel clockwise from the helm.
    steering.wheel.rotation.z=-helm*.423;
    steering.rudder.rotation.y=helm*.553;
    if(captain){
      captain.hero.visible=!!id;
      if(id)captain.steer(steering.wheel.rotation.z,time,drive,motion);
    }
    sails.set(time,drive,motion);
    wake.update(x,z,yaw,drive,time,reducedMotion,speed<0);
  }
  function hide(){root.visible=false;wake.clear();}
  function dispose(){
    if(disposed)return;
    disposed=true;
    sails?.dispose();wake.dispose();disposeModel(root);
  }
  return {update,hide,dispose};
}
