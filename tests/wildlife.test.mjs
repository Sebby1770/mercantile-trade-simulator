import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../web/vendor/three.module.js';
import {createWorld,blocksAt} from '../web/realm/world.js';
const previous=globalThis.document;
globalThis.document={createElement(){return{getContext(){return{fillRect(){},strokeRect(){},fillText(){}};}};}};
const world=createWorld(new T.Scene());globalThis.document=previous;

test('wildlife spawns outside obstacles and buildings',()=>{
 for(const a of world.animals){const p=a.group.position;assert.equal(blocksAt(p.x,p.z,world.colliders,.2),false,`${a.kind} spawn is blocked`);assert.equal(world.roomAt(p.x,p.z),null);}
});
test('wildlife keeps exploring without snapping back and forth at its home boundary',()=>{
 const samples=world.animals.map(a=>({a,yaw:a.group.rotation.y,travel:0,last:a.group.position.clone(),maxTurn:0,lateTravel:0}));
 for(let frame=0;frame<1200;frame++){
  world.update(.05,frame*.05,{x:250,z:250},1);
  for(const s of samples){const p=s.a.group.position,d=p.distanceTo(s.last);s.travel+=d;if(frame>800)s.lateTravel+=d;s.maxTurn=Math.max(s.maxTurn,Math.abs(Math.atan2(Math.sin(s.a.group.rotation.y-s.yaw),Math.cos(s.a.group.rotation.y-s.yaw))));s.last.copy(p);s.yaw=s.a.group.rotation.y;assert.ok(Number.isFinite(p.y));assert.equal(blocksAt(p.x,p.z,world.colliders,.19),false);}
 }
 for(const s of samples){assert.ok(s.maxTurn<=.31,`${s.a.kind} snapped ${s.maxTurn} radians`);assert.ok(s.travel>8,`${s.a.kind} never explored`);assert.ok(s.lateTravel>2,`${s.a.kind} got stuck after roaming`);assert.ok(Math.hypot(s.a.group.position.x-s.a.homeX,s.a.group.position.z-s.a.homeZ)<13,'remains near home');}
});

const {initializeWildlife,updateWildlife}=await import('../web/realm/wildlife.js');
const {animalModel,animateAnimal}=await import('../web/realm/inhabitants.js');
function animal(kind='deer',blocked=()=>false){const a={kind,group:animalModel(kind),homeX:0,homeZ:0,phase:0,speed:1,heading:0};initializeWildlife(a,blocked,()=>0);return a;}
test('flight has a calm-down buffer and pause freezes locomotion and gait',()=>{
 const a=animal(),clear=()=>false,flat=()=>0;
 updateWildlife(a,.05,{x:0,z:-4.9},clear,flat);assert.equal(a.motion.fleeing,true);
 updateWildlife(a,.05,{x:0,z:a.group.position.z-5.1},clear,flat);assert.equal(a.motion.fleeing,true,'does not alternate at five metres');
 updateWildlife(a,.05,{x:0,z:a.group.position.z-8.1},clear,flat);assert.equal(a.motion.fleeing,false);
 const before=JSON.stringify({position:a.group.position,motion:a.motion,heading:a.heading});updateWildlife(a,0,{x:0,z:0},clear,flat);assert.equal(JSON.stringify({position:a.group.position,motion:a.motion,heading:a.heading}),before);
});
test('wildlife steers around a fence, and blocked feet do not keep running in place',()=>{
 const blocked=(x,z,r)=>x>-1-r&&x<1+r&&z>1-r&&z<2+r,a=animal('sheep',blocked),far={x:200,z:200};
 let travel=0,last=a.group.position.clone();for(let i=0;i<600;i++){updateWildlife(a,1/30,far,blocked,()=>0);assert.equal(blocked(a.group.position.x,a.group.position.z,a.motion.radius),false);travel+=a.group.position.distanceTo(last);last.copy(a.group.position);}
 assert.ok(travel>8,'moves around the obstacle');
 const phase=a.motion.phase;for(let i=0;i<60;i++)updateWildlife(a,1/30,far,()=>true,()=>0);
 assert.equal(a.motion.phase,phase);assert.ok(a.motion.blend<.001);animateAnimal(a.group,a.motion.clock,a.motion.blend,false,a.motion.phase);assert.ok(a.group.userData.legs.every(l=>Math.abs(l.rotation.x)<.001));
});
test('roaming is consistent across 30 and 60 fps',()=>{
 const run=dt=>{const a=animal('chicken');for(let i=0;i<8/dt;i++)updateWildlife(a,dt,{x:200,z:200},()=>false,()=>0);return a;};
 const a=run(1/30),b=run(1/60);assert.ok(a.group.position.distanceTo(b.group.position)<.15);assert.ok(Math.abs(a.motion.phase-b.motion.phase)<2);
});
