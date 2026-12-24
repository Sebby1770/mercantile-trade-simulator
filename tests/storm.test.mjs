import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../web/vendor/three.module.js';
import {BOSSES,bossRequirementsMet,inHazard} from '../web/realm/bosses.js';
import {createCombat} from '../web/realm/combat.js';
import {freshState,parseSave} from '../web/realm/economy.js';
import {enemyModel,disposeModel} from '../web/realm/models.js';
import {chooseArchetype,equipWeapon,rewardBoss} from '../web/realm/rpg.js';
import {createSpellEffects} from '../web/realm/spell-effects.js';

const den=BOSSES.storm;
function encounter(range=10,move,ratio=1){
  const state=freshState(),events=[],world={colliders:[]};
  chooseArchetype(state,'human');
  const p=state.position,h=state.hero;
  Object.assign(p,{x:den.x,z:den.z+range,yaw:0,pitch:0});
  const c=createCombat({state:()=>state,world,emit:e=>events.push(e),random:()=>.37});
  const dragon=c.bosses.find(b=>b.boss==='storm');
  c.enemies.splice(0,c.enemies.length,dragon);
  const tick=(n=1)=>{for(let i=0;i<n;i++)c.update(.05);};
  const resolve=()=>tick(Math.ceil(c.hazards[0].remaining/.05)+1);
  tick();
  if(move){
    dragon.health=ratio*dragon.maxHealth;
    dragon.cooldown=0;
    for(const a of den.attacks)if(a.id!==move)dragon.ready[a.id]=Infinity;
    tick();assert.equal(dragon.attack.atk.id,move);
  }
  return {state,c,world,p,h,events,dragon,tick,resolve};
}

test('Vaelith circles the heights and remains an optional hunt with a daily echo',()=>{
  const {state,c,p,h,dragon,tick}=encounter(40);
  assert.ok(!dragon.dormant&&!dragon.engaged);
  tick(60);
  assert.ok(Math.hypot(dragon.x-den.x,dragon.z-den.z)>4);
  p.x=dragon.x;p.z=dragon.z+2;
  tick();assert.equal(c.boss,dragon);
  dragon.health=1;c.attack();
  assert.ok(dragon.dead);
  assert.deepEqual(h.bosses,['storm']);
  assert.equal(h.slain.stormdrake,1);
  assert.ok(!bossRequirementsMet('hollow',['storm','frost','cinder']));
  assert.ok(bossRequirementsMet('hollow',['frost','mire','cinder']));
  assert.ok(equipWeapon(state,'skyfork').ok);
  assert.deepEqual(parseSave(JSON.stringify(state)),state);
  Object.assign(p,{x:den.x,z:den.z+2});
  assert.ok(c.summonEcho('storm').ok);
  assert.ok(dragon.health>den.health);
  dragon.health=1;h.cooldowns.attack=0;c.attack();
  assert.equal(h.slain.stormdrake,2);
  assert.equal(h.weapons.filter(id=>id==='skyfork').length,1);
  assert.equal(c.summonEcho('storm').ok,false);
  assert.deepEqual(parseSave(JSON.stringify(state)),state);
});

test('Earthshatter grounds a dive before the strike and removes its warning',()=>{
  const {c,h,tick,events,dragon}=encounter(11,'swoop');
  const hp=h.health;
  h.slots[0]='earthshatter';
  assert.ok(c.cast(0).ok);
  tick(5);
  assert.ok(dragon.stagger>0);
  assert.equal(c.hazards.length,0);
  assert.ok(!dragon.attack&&!dragon.flight);
  assert.ok(events.some(e=>e.type==='hazard'&&e.phase==='cancel'));
  tick(31);assert.equal(h.health,hp);
});

test('a sidestep beats the dive and the dragon follows its marked path in flight',()=>{
  const {c,h,p,tick,resolve,dragon}=encounter(11,'swoop');
  const hp=h.health,start=dragon.z;
  assert.ok(inHazard(c.hazards[0],p));
  p.x+=3;
  assert.ok(!inHazard(c.hazards[0],p));
  resolve();
  assert.ok(dragon.flight);
  tick(4);
  assert.ok(dragon.z>start+2&&dragon.z<start+20);
  for(let i=0;i<7&&dragon.flight;i++)tick();
  assert.ok(!dragon.flight);
  assert.ok(Math.abs(dragon.z-start-22)<.01);
  assert.equal(h.health,hp);
});

test('wing buffet pushes the player away unless Stoneskin anchors them',()=>{
  for(const protectedByStone of [true,false]){
    const {p,h,resolve}=encounter(8,'gust');
    if(protectedByStone)h.effects.stoneskin=5;
    const z=p.z;
    resolve();
    assert.equal(Math.round(p.z-z),protectedByStone?0:7);
  }
});

test('the two health transitions open with a closing eye and a shifting barrage',()=>{
  const {c,dragon,p,h,tick,resolve}=encounter(9);
  const hp=h.health;
  dragon.cooldown=0;dragon.health=den.health*.69;tick();
  assert.equal(dragon.attack.atk.id,'maelstrom');
  assert.ok(!inHazard(c.hazards[0],p));resolve();
  assert.equal(dragon.attack.name,'Closing eye');
  assert.ok(inHazard(c.hazards[0],p));
  p.z-=5;resolve();
  dragon.cooldown=0;dragon.health=den.health*.32;tick();
  assert.equal(dragon.attack.atk.id,'tempest');
  for(const dx of [2.5,0,2.5]){
    assert.ok(c.hazards.some(hz=>inHazard(hz,p)));
    p.x=den.x+dx;
    assert.ok(c.hazards.every(hz=>!inHazard(hz,p)));
    resolve();
  }
  assert.equal(h.health,hp);
  assert.equal(c.hazards.length,0);
});

test('rolling thunder locks three successive positions and all storm effects expire',()=>{
  const {c,p,resolve,events}=encounter(15,'thunderhead',.65);
  for(let i=0;i<3;i++){
    const hz=c.hazards[0];
    assert.equal(hz.x,p.x);
    p.x+=i%2?-4:4;
    assert.ok(!inHazard(hz,p));resolve();
  }
  const fx=createSpellEffects(new T.Scene(),{quality:'low',reducedMotion:true});
  for(const e of events)if(e.type==='hazard')fx.emit(e);
  for(const move of ['fork','gust','maelstrom']){
    const f=encounter(7,move,.65);f.resolve();
    for(const e of f.events)if(e.type==='hazard')fx.emit(e);
  }
  assert.ok(fx.counts.effects>0);
  for(let i=0;i<80;i++)fx.update(.05,c);
  assert.equal(fx.details.hazards,0);
  assert.equal(fx.counts.effects,0);
  fx.dispose();
});

test('Skyfork calls three distinct bolts after lunging, respecting cover and range',()=>{
  const {state,c,h,p,tick,events,world}=encounter();
  rewardBoss(state,'storm');equipWeapon(state,'skyfork');
  const dummies=[-2,3,4,5,6,10].map(dx=>({id:'target'+dx,kind:'dummy',training:true,health:100,maxHealth:100,x:p.x+dx,z:p.z-3.8}));
  c.enemies.splice(0,c.enemies.length,...dummies);
  world.colliders.push({x1:p.x-1.5,x2:p.x-1,z1:p.z-5,z2:p.z-2});
  assert.ok(c.heavy().heavy);tick(5);
  assert.equal(events.filter(e=>e.type==='lightning').length,3);
  assert.deepEqual(dummies.map(d=>d.health<100),[false,true,true,true,false,false]);
  assert.equal(h.equipped,'skyfork');
});

test('the articulated wings, crest, jaw and flight poses remain finite',()=>{
  const model=enemyModel(den.kind),pose=model.userData.poseWild;
  const shoulder=model.getObjectByName('Shoulder'),jaw=model.getObjectByName('Jaw');
  const rest=[shoulder.rotation.z,jaw.rotation.x];
  pose(1,true,.5,'gust',{phase:1});
  assert.notEqual(shoulder.rotation.z,rest[0]);assert.notEqual(jaw.rotation.x,rest[1]);
  assert.ok(model.getObjectByName('Thunder crown').visible);
  pose(.1,true,0,null,{flight:{duration:.5,remaining:.4}});
  assert.ok(model.getObjectByName('Vaelith').position.y>4);
  model.updateMatrixWorld(true);
  model.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
  pose(2,false,0,null,{phase:2,stagger:1});
  assert.ok(!model.getObjectByName('Thunder crown').visible);
  disposeModel(model);
});
