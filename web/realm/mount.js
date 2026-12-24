import * as T from '../vendor/three.module.js';
import {buildHorse} from './horse.js';
import {seatRider,bridle} from './rider.js';
import {disposeModel} from './models.js';

const turn=Math.PI*2;
const {lerp,clamp,damp}=T.MathUtils;

function bone(part,y0,z0,y1,z1,x0=0,x1=0) {
  const dz=z1-z0, dy=y0-y1;
  const d=Math.hypot(dy,dz),dx=x1-x0;
  part.position.set(x0,y0,z0);
  part.rotation.set(Math.atan2(-dz,dy),0,Math.atan2(dx,d),'XZY');
  part.scale.y=Math.hypot(d,dx);
}

// Feet travel backwards at ground speed during contact, then ease forward
// on the recovery stroke. The fore knee and hind hock fold in opposite directions.
function placeLeg(rig,body,cycle,drive,walk,gallop,stride,contact) {
  const {s,front,upper,lower,cannon,hoof}=rig;
  const offset=front?(s<0?.5:0):(s<0?0:.5);
  const lead=front?(s<0?.35:-.49):(s<0?0:.156);
  const walkOffset=front?(s<0?.25:-.25):offset;
  const phase=lerp(lerp(offset,lead,gallop),walkOffset,walk);
  const t=T.MathUtils.euclideanModulo(cycle-phase,1);
  const swing=Math.max(0,(t-contact)/(1-contact));
  const reach=(swing===0?t/contact-.5:.5-swing*swing*(3-2*swing))*stride;
  const lift=Math.sin(swing*Math.PI)**2*drive*(1-walk*.51);
  const z0=front?-.524:.549;
  const z=z0+reach, y=lift*lerp(.246,.357,gallop);
  const pitch=body.rotation.x;
  const startY=body.position.y+.022-z0*Math.sin(pitch);
  const rootZ=z0+reach*.144;
  const footAngle=lift*(.27+.54*Math.sin(turn*swing));
  const ankleZ=z+.048*Math.cos(footAngle)+.164*Math.sin(footAngle);
  const ankleY=y+.164*Math.cos(footAngle)-.048*Math.sin(footAngle);
  const flex=(front?.257:-.536)+.96*reach+(front?.323:-.333)*lift;
  const length=front?.366:.426;
  const elbowY=startY-Math.cos(flex)*length;
  const elbowZ=rootZ+Math.sin(flex)*length;
  const dy=ankleY-elbowY,dz=ankleZ-elbowZ;
  const dist=Math.hypot(dy,dz);
  const half=dist*.5;
  const radius=front?.354:.413;
  const bend=Math.sqrt(Math.max(.001,radius*radius-half*half))*(front?1:-1);
  const kneeY=elbowY+dy*.5-dz*bend/dist;
  const kneeZ=elbowZ+dz*.5+dy*bend/dist;
  // At a long trot the hind feet pass just outside the forefeet.
  // Keep each track fixed through contact, with the shoulder anchored.
  const track=s*(front?-1:1)*.086*T.MathUtils.smoothstep(stride,.79,1.139)*(1-gallop);
  bone(upper,startY,rootZ,elbowY,elbowZ,0,track*.36);
  bone(lower,elbowY,elbowZ,kneeY,kneeZ,track*.36,track*.83);
  bone(cannon,kneeY,kneeZ,ankleY,ankleZ,track*.83,track);
  hoof.position.set(track,y,z);
  hoof.rotation.x=footAngle;
}

function pose(g,time,cycle,drive,gallop,pace,motion,frequency=1) {
  const {body,neck,head,tail,brush,mane,ears,eyes,legs}=g.userData;
  const walk=1-T.MathUtils.smoothstep(pace,2.9,5.45);
  const contact=lerp(lerp(.278,.517,walk),.184,gallop);
  const stride=Math.min(1.35,pace*contact/frequency);
  const beat=Math.sin((cycle-.127)*turn);
  const bounce=lerp(-Math.cos(turn*(cycle-.12)*2),-beat,gallop)*drive*(1-walk*.54);
  const breath=Math.sin(time*1.96);
  body.position.y=1.182+motion*(.007*breath+bounce*(.042+.039*gallop));
  body.rotation.x=motion*drive*(.016+.055*gallop)*Math.cos(turn*cycle);
  neck.rotation.x=motion*(.029*breath-.081*drive-.104*gallop-.06*bounce);
  neck.rotation.y=motion*Math.sin(time*.69)*(.08-.067*drive);
  head.rotation.x=motion*(.072*Math.sin(time*1.2)-.101*bounce);
  tail.rotation.x=-.041-.379*drive-.173*gallop+motion*(.054*Math.sin(time*3.5)+.085*bounce);
  tail.rotation.z=motion*(.115*Math.sin(time*2.17)+.08*beat*drive);
  brush.rotation.x=-.226*drive+motion*(.115*Math.sin(time*2.17+.674)+.129*bounce);
  brush.rotation.z=motion*.19*Math.sin(time*2.17-.496);
  mane.rotation.x=motion*(.021*Math.sin(time*4.53)+.059*beat*drive);
  for(let i=0;i<2;i++){
    ears[i].rotation.x=.147*drive+motion*(.063*Math.sin(time*3.2+i)+.472*Math.max(0,Math.cos(time*2.44+i*2.7)-.69));
    eyes[i].scale.y=Math.max(.1,1-32*Math.max(0,Math.sin(time*1.543)-.971));
  }
  for(const leg of legs)placeLeg(leg,body,cycle,drive,walk,gallop,stride,contact);
  return bounce;
}

export function horseModel(coat='chestnut') {
  const horse=buildHorse(coat);
  animateHorse(horse,0);
  return horse;
}

export function animateHorse(horse,time) {
  pose(horse,time,0,0,0,0,1);
}

// A hoof scuffs the road at push-off. Keep a short trail in world coordinates
// so dust stays on the road when the rider changes course. One draw, no lights.
function hoofDust(scene) {
  const count=18;
  const geometry=new T.BufferGeometry();
  const position=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
  const age=new T.BufferAttribute(new Float32Array(count).fill(1),1).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',position);
  geometry.setAttribute('age',age);
  const material=new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{stardust:{value:false}},
    vertexShader:`
      attribute float age;
      uniform bool stardust;
      varying float opacity;
      void main(){
        vec4 p = modelViewMatrix * vec4(position,1.);
        gl_Position = projectionMatrix * p;
        gl_PointSize = clamp((67.+160.*age)/max(-p.z,1.), 1., 63.);
        opacity = .36*(1.-age)*(1.-age);
        if(stardust){
          float phase = float(gl_VertexID);
          gl_PointSize = clamp((130.-72.*age)*(1.+.24*sin(phase*17.+age*9.))/max(-p.z,1.), 1., 60.);
          opacity = (1.-age)*(.81+.19*sin(phase*11.+age*10.));
        }
      }`,
    fragmentShader:`
      varying float opacity;
      uniform bool stardust;
      void main(){
        float d = length(gl_PointCoord-.5);
        gl_FragColor = vec4(.93,.79,.57,opacity*(1.-smoothstep(.05,.5,d)));
        if(stardust){
          vec2 uv = abs(gl_PointCoord-.5);
          float star = 1.-smoothstep(.28,.5,max(uv.x,uv.y)+5.*min(uv.x,uv.y));
          float haze = 1.-smoothstep(0.,.5,d);
          gl_FragColor = vec4(mix(vec3(.04,.64,1.),vec3(.95,2.,2.),star), opacity*(.5*haze+star));
        }
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const particles=new T.Points(geometry,material);
  particles.name='hoof-dust';
  particles.frustumCulled=false;
  particles.visible=false;
  scene.add(particles);
  const feet=new Uint8Array(4),point=new T.Vector3();
  let next=0;
  function clear(){
    particles.visible=false;
    age.array.fill(1);
    feet.fill(0);
  }
  function update(dt,legs,driving,stardust){
    material.uniforms.stardust.value=stardust;
    const duration=stardust?.475:.34;
    let shown=false;
    for(let i=0;i<count;i++){
      if(age.array[i]>=1)continue;
      age.array[i]=Math.min(1,age.array[i]+dt/duration);
      position.array[i*3+1]+=dt*(.41+.55*(1-age.array[i]))*(stardust?1.31+.67*Math.sin(i*2.7):1);
      shown=true;
    }
    for(let j=0;j<legs.length;j++){
      const {hoof,s}=legs[j];
      const raised=hoof.position.y>.009;
      if(raised&&!feet[j]&&driving){
        hoof.getWorldPosition(point);
        for(let k=0;k<3;k++){
          const scatter=stardust?.167:.047;
          position.setXYZ(next,point.x+k*s*scatter,point.y+.019*k,point.z+Math.sin(next)*scatter*3);
          age.array[next]=.064*k;
          next=(next+1)%count;
        }
        shown=true;
      }
      feet[j]=raised;
    }
    particles.visible=shown;
    if(shown)position.needsUpdate=age.needsUpdate=true;
  }
  return {update,clear,dispose(){particles.removeFromParent();geometry.dispose();material.dispose();}};
}

export function createMount(scene) {
  const root=new T.Group();
  root.name='mount';root.visible=false;
  scene.add(root);
  const dust=hoofDust(scene);
  let horse,rider,lines,heroId,cycle=0,speed=0,steering=0,disposed=false;
  function update(dt,{position,archetype='human',moving=false,sprint=false,coat='chestnut',time=0,ground=0,reducedMotion=false,speed:velocity}) {
    if(disposed)return;
    if(horse?.userData.coat!==coat) {
      if(horse){disposeModel(horse);dust.clear();}
      rider=null;lines=null;
      horse=horseModel(coat);
      root.add(horse);
    }
    if(!rider||archetype!==heroId) {
      if(rider){lines.dispose();disposeModel(rider.hips);}
      rider=seatRider(horse.userData.saddle,archetype);
      lines=bridle(horse,rider);
      heroId=archetype;
    }
    const requested=moving?(velocity??(sprint?14.6:8.4)):0;
    speed=root.visible?damp(speed,requested,12,dt):requested;
    // Follow the shortest turn across the -π/π seam. Let the rider and
    // horse look into a bend before leaning, without rolling the camera.
    const delta=position.yaw-root.rotation.y;
    if(!root.visible||reducedMotion)steering=0;
    else if(dt>0){
      const rate=Math.atan2(Math.sin(delta),Math.cos(delta))/dt;
      steering=damp(steering,clamp(rate/2,-1,1),7,dt);
    }
    root.visible=true;
    root.position.set(position.x,ground,position.z);
    root.rotation.y=position.yaw;
    const pace=Math.abs(speed);
    const drive=clamp(pace/3,0,1);
    const gallop=T.MathUtils.smoothstep(pace,8.5,13);
    const frequency=Math.min(2.52,1.21+pace*.086);
    if(pace>.005)cycle=(cycle+Math.sign(speed)*frequency*dt)%1;
    const motion=reducedMotion?.18:1;
    const bounce=pose(horse,time,cycle,drive,gallop,pace,motion,frequency);
    horse.userData.body.rotation.z=steering*drive*.039;
    horse.userData.neck.rotation.y+=steering*.15;
    rider.hips.rotation.z=-steering*drive*.074;
    rider.hips.rotation.x=drive*(.114+gallop*.115)+motion*.035*bounce;
    rider.hips.position.y=.011+motion*(1-bounce)*.023*drive;
    rider.head.rotation.x=-drive*.14;
    rider.head.rotation.y=motion*Math.sin(time*.835)*.061+steering*.18;
    rider.cloak.rotation.x=.163*drive+motion*.052*bounce;
    for(const arm of rider.arms)arm.rotation.x=-.315+motion*.038*bounce;
    lines.update();
    if(reducedMotion)dust.clear();
    else dust.update(dt,horse.userData.legs,pace>2,coat==='celestial');
  }
  function hide(){root.visible=false;dust.clear();}
  function dispose(){if(disposed)return;disposed=true;dust.dispose();disposeModel(root);}
  return {update,hide,dispose};
}
