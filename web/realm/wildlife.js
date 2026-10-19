// Wildlife locomotion owns its clock, heading and travel phase. Render animation
// must follow actual displacement, including when an obstacle stops a step.
const angleDelta=(to,from)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
const radii={deer:.4,sheep:.38,rabbit:.22,chicken:.22};
export function initializeWildlife(a,blocked,surface){
 const p=a.group.position,r=radii[a.kind];
 if(blocked(p.x,p.z,r)){
  let found=false;
  for(let ring=1;ring<=24&&!found;ring++)for(let i=0;i<24;i++){
   const angle=i*Math.PI/12+a.phase,x=a.homeX+Math.sin(angle)*ring*.5,z=a.homeZ+Math.cos(angle)*ring*.5;
   if(!blocked(x,z,r)){p.x=x;p.z=z;found=true;break;}
  }
  if(!found)throw new Error(`No safe wildlife spawn for ${a.kind}`);
 }
 a.homeX=a.x=p.x;a.homeZ=a.z=p.z;p.y=surface(p.x,p.z);a.group.rotation.y=a.heading;
 a.motion={radius:r,clock:0,phase:a.phase,blend:0,returning:false,fleeing:false,avoidTime:0,avoidHeading:a.heading,walkTime:2+(a.phase%4),restTime:0,turn:0};
}
export function updateWildlife(a,dt,player,blocked,surface){
 const m=a.motion,p=a.group.position;if(!(dt>0)||!Number.isFinite(dt))return;
 // Same bounded simulation step as the game loop; never leap across scenery.
 dt=Math.min(dt,.05);m.clock+=dt;m.avoidTime=Math.max(0,m.avoidTime-dt);
 const d=Math.hypot(p.x-player.x,p.z-player.z),wild=a.kind==='deer'||a.kind==='rabbit';
 m.fleeing=wild&&d<(m.fleeing?8:5);
 const home=Math.hypot(p.x-a.homeX,p.z-a.homeZ);
 if(home>10)m.returning=true;else if(home<3)m.returning=false;
 let wanted;
 if(m.fleeing)wanted=Math.atan2(p.x-player.x,p.z-player.z);
 else if(m.returning)wanted=Math.atan2(a.homeX-p.x,a.homeZ-p.z);
 else wanted=a.heading+Math.sin(m.clock*.37+a.phase)*.24*dt;
 let moving=m.fleeing||m.returning;
 if(!moving){
  if(m.restTime>0){m.restTime=Math.max(0,m.restTime-dt);if(m.restTime===0){m.walkTime=4+(Math.sin(++m.turn*2.4+a.phase)+1)*2;wanted=a.heading+Math.sin(m.turn*1.7+a.phase)*1.3;}}
  else{m.walkTime-=dt;moving=true;if(m.walkTime<=0){m.restTime=1.5+(Math.sin(m.turn+a.phase)+1)*1.25;moving=false;}}
 }
 const speed=m.fleeing?(a.kind==='deer'?3.8:3.2):a.speed;
 const clear=(heading,length)=>{for(let step=.15;step<length+.15;step+=.15){const s=Math.min(step,length);if(blocked(p.x+Math.sin(heading)*s,p.z+Math.cos(heading)*s,m.radius))return false;}return true;};
 if(moving){
  if(m.avoidTime>0)wanted=m.avoidHeading;
  else if(!clear(wanted,.9+speed*.2)){
   // Remember the chosen side instead of changing direction on every frame.
   const side=Math.sin(a.phase+m.turn)>=0?1:-1;
   for(const offset of [side*.65,-side*.65,side*1.25,-side*1.25,side*1.9,-side*1.9,Math.PI]){
    if(clear(wanted+offset,.9+speed*.2)){wanted+=offset;break;}
   }
   m.avoidHeading=wanted;m.avoidTime=1.1;
  }
  const delta=angleDelta(wanted,a.heading),turnRate=m.fleeing?5:2.4;
  a.heading+=Math.max(-turnRate*dt,Math.min(turnRate*dt,delta));
  // Turn before walking, rather than skating sideways through the turn.
  const stride=dt*speed*Math.max(0,Math.cos(angleDelta(wanted,a.heading)));
  const oldX=p.x,oldZ=p.z;
  if(stride>0&&clear(a.heading,stride)){p.x+=Math.sin(a.heading)*stride;p.z+=Math.cos(a.heading)*stride;}
  const travelled=Math.hypot(p.x-oldX,p.z-oldZ);
  m.phase+=travelled*({deer:6,sheep:8,rabbit:10,chicken:13}[a.kind]);
  m.blend+=(Math.min(1,travelled/(dt*a.speed))-m.blend)*(1-Math.exp(-12*dt));
 }else m.blend*=Math.exp(-12*dt);
 a.group.rotation.y=a.heading;p.y=surface(p.x,p.z);a.x=p.x;a.z=p.z;
}
