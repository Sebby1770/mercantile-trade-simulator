import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../web/vendor/three.module.js';
import {BOSSES,bossRequirementsMet,inHazard} from '../web/realm/bosses.js';
import {ports} from '../web/realm/coast.js';
import {createCombat,isSanctuary} from '../web/realm/combat.js';
import {freshState,parseSave} from '../web/realm/economy.js';
import {enemyModel,disposeModel,weaponModel} from '../web/realm/models.js';
import {chooseArchetype,equipWeapon,rewardBoss} from '../web/realm/rpg.js';
import {createSpellEffects} from '../web/realm/spell-effects.js';

const den=BOSSES.tide;
function encounter(range=5,move,ratio=1){
  const state=freshState(),events=[],world={colliders:[]};
  chooseArchetype(state,'human');
  const p=state.position,h=state.hero;
  Object.assign(p,{x:den.x,z:den.z+range,yaw:0,pitch:0});
  const c=createCombat({state:()=>state,world,emit:e=>events.push(e),random:()=>.37});
  const crab=c.bosses.find(b=>b.boss==='tide');
  c.enemies.splice(0,c.enemies.length,crab);
  const tick=(n=1)=>{for(let i=0;i<n;i++)c.update(.05);};
  const resolve=()=>tick(Math.ceil(c.hazards[0].remaining/.05)+1);
  tick();
  if(move){
    crab.health=ratio*crab.maxHealth;
    crab.cooldown=0;
    for(const a of den.attacks)if(a.id!==move)crab.ready[a.id]=Infinity;
    tick();assert.equal(crab.attack.atk.id,move);
  }
  return {state,c,world,p,h,events,crab,tick,resolve};
}

test('Marrox grants Undertow once, survives a save round trip and leaves the old seal intact',()=>{
  const {state,c,h,crab}=encounter(2);
  assert.equal(c.boss,crab);
  crab.health=1;c.attack();
  assert.ok(crab.dead);
  assert.deepEqual(h.bosses,['tide']);
  assert.equal(h.slain.reefcrab,1);
  assert.ok(!bossRequirementsMet('hollow',['tide','frost','cinder']));
  assert.ok(bossRequirementsMet('hollow',['frost','mire','cinder']));
  assert.ok(equipWeapon(state,'undertow').ok);
  assert.deepEqual(parseSave(JSON.stringify(state)),state);
  assert.ok(c.summonEcho('tide').ok);
  assert.ok(crab.health>den.health);
  crab.health=1;h.cooldowns.attack=0;c.attack();
  assert.equal(h.slain.reefcrab,2);
  assert.equal(h.weapons.filter(id=>id==='undertow').length,1);
  assert.equal(c.summonEcho('tide').ok,false);
  assert.deepEqual(parseSave(JSON.stringify(state)),state);
});

test('Pearlwatch is safe and boarding or retreating to the pier cancels pending strikes',()=>{
  const port=ports[0];
  assert.ok(isSanctuary({x:port.x+31,z:port.z}));
  assert.ok(!isSanctuary(den));
  for(const sail of [true,false]){
    const {state,c,h,p,tick,crab}=encounter(8,'pearl');
    const hp=h.health;
    if(sail)state.coast={...state.coast,sailing:true};
    else Object.assign(p,{x:den.x+34,z:den.z});
    tick();assert.equal(c.boss,null);assert.equal(c.hazards.length,0);
    if(sail){
      c.setBlocking(true);assert.ok(!c.blocking);
      for(const action of [c.attack,c.heavy,c.pressAttack,c.cast,c.dodge,c.summonEcho])
        assert.equal(action().ok,false);
    }
    tick(90);
    assert.equal(c.boss,null);assert.equal(h.health,hp);
    assert.equal(crab.health,crab.maxHealth);
  }
});

test('a pearl bursts at the original mark and crossing all five rays only hurts once',()=>{
  const {p,h,c,resolve}=encounter(9,'pearl');
  const {x,z}=p,hp=h.health;
  p.x+=5;resolve();
  assert.equal(h.health,hp);
  assert.equal(c.hazards.length,5);
  Object.assign(p,{x,z});
  assert.ok(c.hazards.every(m=>m.x===x&&m.z===z&&inHazard(m,p)));
  resolve();
  assert.ok(hp>h.health&&hp-h.health<=19);
});

test('a heavy blow or storm magic opens the vault and cancels the explosion',()=>{
  for(const magic of [true,false]){
    const {c,h,events,crab,tick}=encounter(2,'vault',.6);
    const hp=h.health;
    c.attack();assert.ok(crab.attack);
    if(magic){h.learned.push('lightning');h.slots[0]='lightning';assert.ok(c.cast(0).ok);}
    else{h.cooldowns.attack=0;assert.ok(c.heavy().heavy);}
    tick(5);
    assert.ok(!crab.attack&&crab.stagger>0);
    assert.equal(c.hazards.length,0);
    assert.ok(events.some(e=>e.type==='shell-break'));
    tick(44);assert.equal(h.health,hp);
  }
});

test('charged arrows can crack the pearl from shore but never hit from a ship or distant dock',()=>{
  for(const range of [10,34]){
    const {p,state,h,c,crab,tick,events}=encounter(10,'vault',.6);
    h.weapons.push('longbow');
    assert.ok(equipWeapon(state,'longbow').ok);
    if(range>30)Object.assign(p,{x:den.x+range,z:den.z,yaw:Math.PI/2});
    assert.ok(c.heavy().heavy);
    tick(20);
    if(range<30)assert.ok(events.some(e=>e.type==='shell-break'));
    else assert.ok(!crab.engaged&&!events.some(e=>e.type==='hit'));
  }
});

test('king tide closes around the island then leaves a safe outer ring',()=>{
  const {p,h,c,resolve}=encounter(9,'kingtide',.3);
  const hp=h.health;
  for(const d of [10,4,11]){
    const mark=c.hazards[0];
    assert.equal(mark.x,den.x);assert.equal(mark.z,den.z);
    p.z=den.z+d;
    assert.ok(!inHazard(mark,p));resolve();
    assert.equal(p.z,den.z+d);
  }
  assert.equal(h.health,hp);assert.equal(c.hazards.length,0);
});

test('claws alternate, breakers run outward and a sidestep beats the marked reef charge',()=>{
  const claws=encounter(6,'pincer'),left=claws.c.hazards[0].yaw;
  claws.resolve();assert.ok(Math.abs(left-claws.c.hazards[0].yaw)>.9);
  const waves=encounter(6,'surf');
  for(const r of [10,16,22]){
    assert.equal(waves.c.hazards[0].radius,r);waves.resolve();
  }
  const {crab,h,p,c,tick,resolve}=encounter(11,'scuttle');
  const hp=h.health;
  assert.ok(inHazard(c.hazards[0],p));p.x+=4;resolve();
  assert.ok(crab.flight);tick(12);
  assert.ok(crab.z>den.z+16&&crab.z<=den.z+den.arena);
  assert.equal(h.health,hp);
});

test('Undertow reels ordinary targets into axe range, respecting walls and bosses',()=>{
  for(const wall of [false,true]){
    const {state,c,p,world,tick,crab}=encounter(5);
    rewardBoss(state,'tide');assert.ok(equipWeapon(state,'undertow').ok);
    const targets=[10,18].map((d,i)=>({id:'target'+i,kind:'troll',x:p.x,z:p.z-d,
      homeX:p.x,homeZ:p.z-d,attackTime:10,speed:0,health:500,maxHealth:500,orbit:1}));
    c.enemies.push(...targets);
    if(wall)world.colliders.push({x1:p.x-2,x2:p.x+2,z1:p.z-7,z2:p.z-6});
    assert.ok(c.heavy().heavy);tick(16);
    assert.ok(crab.health<crab.maxHealth&&!crab.reel);
    assert.ok(Math.abs(p.z-targets[0].z-(wall?10:2.65))<.01);
    assert.equal(targets[0].health===500,wall);
    assert.equal(targets[1].health,500);
  }
});

test('the vault, pincers and anchor animate with bounded, expiring effects',()=>{
  const model=enemyModel(den.kind),pose=model.userData.poseWild,axe=weaponModel('undertow');
  const finger=model.getObjectByName('Movable finger'),pearl=model.getObjectByName('Moon pearl');
  const rest=finger.rotation.z;
  pose(.75,true,.65,'pincer',{attack:{step:1}});
  assert.notEqual(finger.rotation.z,rest);
  pose(1,false,.8,'vault',{phase:1});assert.ok(pearl.scale.x>1.3);
  pose(1,false,0,null,{stagger:1});assert.ok(!pearl.visible);
  for(const obj of [model,axe]){
    obj.updateMatrixWorld(true);
    obj.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
    disposeModel(obj);
  }
  const fx=createSpellEffects(new T.Scene(),{quality:'low',reducedMotion:true});
  const {c,state,events}=encounter(8);
  rewardBoss(state,'tide');equipWeapon(state,'undertow');c.heavy();
  for(const e of events)if(e.type==='anchor')fx.emit(e);
  assert.ok(fx.counts.effects>0);
  for(const move of ['pearl','kingtide','surf','vault']){
    const f=encounter(7,move,move==='kingtide'?.3:.6);
    for(let i=0;i<3&&f.c.hazards.length;i++)f.resolve();
    for(const e of f.events)if(e.type==='hazard')fx.emit(e);
  }
  for(let i=0;i<80;i++)fx.update(.05,c);
  assert.equal(fx.details.hazards,0);
  assert.equal(fx.counts.effects,0);
  fx.dispose();
});
