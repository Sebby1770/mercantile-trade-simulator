import * as T from '../vendor/three.module.js';
import {blocksAt,surfaceAt,moveWithCollision} from './world.js';
import {createMount} from './mount.js';
import {activeLeg,passGate,coats} from './freight.js';

// The seal hangs over the actual road, and the luminous chevrons point
// toward the following seal. Riding through its circle stamps the manifest.
export function roadSeal(scene){
  const root=new T.Group(),float=new T.Group();
  const amber=new T.MeshBasicMaterial({color:0xffc15d,toneMapped:false});
  const cream=new T.MeshBasicMaterial({color:0xfff1b7,toneMapped:false});
  const haze=new T.MeshBasicMaterial({color:0xffbc43,blending:T.AdditiveBlending,transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide});
  const put=(group,geo,mat,y)=>{const m=new T.Mesh(geo,mat);m.position.y=y;group.add(m);return m;};
  for(const size of [6.6,6.85])put(root,new T.TorusGeometry(size,.045,6,64),amber,.15).rotation.x=Math.PI/2;
  for(const sign of [-1,1]){
    const mast=put(root,new T.CylinderGeometry(.04,.12,6,6),cream,3);mast.position.x=sign*4.5;
    const lantern=put(root,new T.OctahedronGeometry(.45),amber,6);lantern.position.x=sign*4.5;
    const aura=put(root,new T.CylinderGeometry(.03,.94,9,8,1,true),haze,4.5);aura.position.x=sign*4.5;
  }
  for(let i=0;i<3;i++)for(const sign of [-1,1]){
    const arrow=put(root,new T.BoxGeometry(1.46,.05,.23),i===0?cream:amber,.19);
    arrow.position.x=sign*.6;arrow.position.z=i*1.24;
    arrow.rotation.y=sign*.55;
  }
  put(float,new T.TorusGeometry(1,.057,6,4),cream,0);
  const gem=put(float,new T.OctahedronGeometry(.61),amber,0);
  gem.scale.y=1.35;
  root.add(float);scene.add(root);root.visible=false;
  return {
    hide(){root.visible=false;},
    update(state,time){
      const leg=activeLeg(state);
      root.visible=!!leg&&!leg.ready;
      if(!root.visible)return;
      const {target,job,r,dest}=leg,after=r.gates[job.gate+1]||dest;
      root.position.set(target.x,surfaceAt(target.x,target.z),target.z);
      root.rotation.y=Math.atan2(after.x-target.x,after.z-target.z);
      float.position.y=4.85+.26*Math.sin(time*2);
      float.rotation.y=state.position.yaw-root.rotation.y;
      gem.rotation.y=time*2.5;
    }
  };
}

export function rideMotion(dt,position,controls,coat,world,factor){
  const {turn,drive,sprint}=controls;
  const steering=turn*dt*(sprint?1.86:2.35);
  position.yaw-=steering;
  const speed=drive*(drive<0?4.3:sprint?14.6:8.4)*coats[coat].speed*factor;
  const {x,z,yaw}=position;
  moveWithCollision(position,-Math.sin(yaw)*speed*dt,-Math.cos(yaw)*speed*dt,world.colliders,.58);
  // Never let a horse step into a building, even through an open door.
  if(world.roomAt(position.x,position.z)){
    position.x=x;position.z=z;
    return 0;
  }
  return Math.sign(speed)*Math.hypot(position.x-x,position.z-z)/dt;
}

export function createJourney(scene,camera,controls,world,settings,notify,stamp){
  const mount=createMount(scene),seal=roadSeal(scene),hud=document.querySelector('#hud');
  const button=document.querySelector('#ride-button'),gait=document.querySelector('#gait');
  let riding=false,speed=0,eye=null,range=5.5,wasReady=false;
  function leave(){
    if(!riding)return;
    riding=false;speed=0;mount.hide();eye=null;
    hud.classList.remove('riding');button.setAttribute('aria-pressed','false');
    button.querySelector('span').textContent='Ride';button.setAttribute('aria-label','Ride horse');
    controls.pitch=0;
  }
  function toggle(s,combat){
    if(riding){leave();return;}
    const p=s.position;
    if(combat.boss||combat.dodging||s.hero.effects.root>0||combat.channel){
      notify('Finish your action or leave the arena before mounting.');return;
    }
    if(world.roomAt(p.x,p.z)||blocksAt(p.x,p.z,world.colliders,.58)){
      notify('Find a little more space outdoors to mount.');return;
    }
    combat.setHeld(false);combat.setBlocking(false);
    riding=true;
    controls.pitch=0;
    hud.classList.add('riding');button.setAttribute('aria-pressed','true');
    button.querySelector('span').textContent='Dismount';button.setAttribute('aria-label','Dismount');
  }
  function move(dt,s,input,mult){
    if(!dt)return false;
    const p=s.position;
    p.yaw=controls.yaw;
    speed=rideMotion(dt,p,input,s.guild.coat,world,mult);
    controls.yaw=p.yaw;
    return Math.abs(speed)>.1;
  }
  function update(dt,time,s,moving,sprint){
    const passed=passGate(s,dt),leg=activeLeg(s);
    if(passed||(leg?.ready&&!wasReady))stamp(!!leg?.ready);
    wasReady=!!leg?.ready;
    seal.update(s,time);
    if(!riding)return;
    const p=s.position,ground=surfaceAt(p.x,p.z),coat=s.guild.coat;
    mount.update(dt,{position:p,archetype:s.hero.archetype,moving,sprint,coat,time,ground,speed,reducedMotion:settings.reducedMotion});
    const text=coats[coat].name+'  ·  '+(!moving?'Standing':speed<0?'Backing':sprint?'Gallop':'Trot');
    if(gait.textContent!==text)gait.textContent=text;
    controls.pitch=T.MathUtils.clamp(controls.pitch,-.5,.23);
    const yaw=p.yaw,sn=Math.sin(yaw),cs=Math.cos(yaw);
    let distance=5.35+(sprint?.6:0);
    // Pull in promptly by walls, then ease back out when the path clears.
    for(let d=.55;d<distance+.2;d+=.2){
      if(blocksAt(p.x+sn*d,p.z+cs*d,world.colliders,.18)){
        distance=Math.max(.45,d-.3);break;
      }
    }
    range=Math.min(distance,T.MathUtils.damp(range,distance,4,dt));
    const pitch=controls.pitch-.215;
    const height=ground+2.35-Math.tan(pitch)*range+Math.max(0,4.2-range)*.37;
    eye=eye===null||Math.abs(eye-height)>3?height:T.MathUtils.damp(eye,height,14,dt);
    camera.position.set(p.x+sn*range,eye,p.z+cs*range);
    camera.rotation.set(pitch,yaw,0,'YXZ');
  }
  return {get riding(){return riding;},leave,toggle,move,update,hideMarker:seal.hide};
}
