import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../web/vendor/three.module.js';
import {BOSSES,bossRequirementsMet} from '../web/realm/bosses.js';
import {freshState,parseSave} from '../web/realm/economy.js';
import {chooseArchetype,equipWeapon,rewardBoss,stats,WEAPONS} from '../web/realm/rpg.js';
import {createCombat,ENCOUNTERS,isSanctuary} from '../web/realm/combat.js';
import {enemyModel,weaponModel,disposeModel} from '../web/realm/models.js';

const hunts=['amber','bloom','sun'];
function fixture(x=0,z=-60){
  const state=freshState(),events=[],world={colliders:[]};
  chooseArchetype(state,'human');
  Object.assign(state.position,{x,z,yaw:0,pitch:0});
  const combat=createCombat({state:()=>state,world,emit:e=>events.push(e),random:()=>.4});
  const advance=t=>{for(let i=0;i<Math.round(t*20);i++)combat.update(.05);};
  return {state,hero:state.hero,events,world,combat,advance};
}
function fight(key,range=2){
  const b=BOSSES[key],f=fixture(b.x,b.z+range);
  const enemy=f.combat.bosses.find(e=>e.boss===key);
  f.combat.enemies.splice(0,f.combat.enemies.length,enemy);
  f.advance(.05);assert.equal(f.combat.boss,enemy);
  return {...f,enemy};
}
function forceAttack(key,id,range=4){
  const f=fight(key,range),{enemy}=f;
  enemy.cooldown=0;enemy.health=enemy.maxHealth*.2;
  for(const move of BOSSES[key].attacks)if(move.id!==id)enemy.ready[move.id]=Infinity;
  f.advance(.05);
  assert.equal(enemy.phase,2);
  assert.equal(enemy.attack.atk.id,id);
  assert.equal(enemy.attack.name,enemy.attack.atk.name);
  return f;
}

test('castle yards protect travellers while camps and the eight arenas remain hostile',()=>{
  assert.ok(isSanctuary({x:0,z:-38}));
  assert.ok(isSanctuary({x:108,z:-145}));
  for(const camp of ENCOUNTERS)assert.ok(!isSanctuary(camp),camp.name);
  for(const arena of Object.values(BOSSES))assert.ok(!isSanctuary(arena),arena.name);
  const {combat}=fixture();
  for(const e of combat.enemies.filter(e=>e.id.startsWith('hostile-')))assert.ok(!isSanctuary(e),e.id);
  assert.equal(combat.enemies.find(e=>e.id==='hostile-42').kind,'wolf');
  assert.equal(combat.enemies.find(e=>e.id==='hostile-43').kind,'hart');
});

test('new hunts persist independently of the rift and grant a single reward plus daily echoes',()=>{
  assert.equal(bossRequirementsMet('hollow',hunts),false);
  assert.equal(bossRequirementsMet('hollow',['frost','mire','cinder']),true);
  for(const key of hunts){
    const {enemy,combat,state,hero}=fight(key),def=BOSSES[key];
    assert.ok(!enemy.dormant);
    enemy.health=1;combat.attack();
    assert.ok(enemy.dead);
    assert.deepEqual(hero.bosses,[key]);
    assert.equal(hero.slain[def.kind],1);
    assert.equal(WEAPONS[def.weapon].legendary,key);
    assert.ok(equipWeapon(state,def.weapon).ok);
    assert.deepEqual(parseSave(JSON.stringify(state)),state);
    assert.ok(combat.summonEcho(key).ok);
    assert.ok(enemy.health>def.health);
    enemy.health=1;hero.cooldowns.attack=0;
    equipWeapon(state,'sword');combat.attack();
    assert.equal(hero.slain[def.kind],2);
    assert.equal(hero.weapons.filter(id=>id===def.weapon).length,1);
    assert.equal(combat.summonEcho(key).ok,false);
    assert.deepEqual(parseSave(JSON.stringify(state)),state);
  }
});

test('Oren marks three lanes and turns for the return charge',()=>{
  const f=forceAttack('amber','hunt',9);
  assert.equal(f.enemy.attack.unblockable,true);
  assert.deepEqual(f.combat.hazards.map(h=>h.x),[-226,-221,-216]);
  f.state.position.x+=2.5;
  f.advance(1.4);
  assert.equal(f.hero.health,stats(f.hero).health,'a gap between the lanes is safe');
  const g=forceAttack('amber','return',5);
  g.advance(1.05);
  assert.equal(g.enemy.attack.step,1);
  assert.ok(g.enemy.z>g.state.position.z);
  assert.ok(Math.cos(g.enemy.heading)<-.99);
  g.advance(1);
  assert.ok(g.enemy.z<g.state.position.z);
});

test('Lysara marks the centre and six petals, then alternates outer and inner hazards',()=>{
  const f=forceAttack('bloom','flower',9);
  assert.equal(f.combat.hazards.length,7);
  const [centre,...petals]=f.combat.hazards;
  assert.equal(centre.x,f.state.position.x);assert.equal(centre.z,f.state.position.z);
  for(const h of petals)assert.ok(Math.abs(Math.hypot(h.x-centre.x,h.z-centre.z)-5.5)<1e-6);
  const g=forceAttack('bloom','equinox',9);
  assert.equal(g.combat.hazards[0].shape,'ring');
  g.advance(1.7);
  assert.equal(g.combat.hazards[0].shape,'circle');
  assert.equal(g.enemy.attack.unblockable,false);
});

test('Khezir rotates the second set of rays and overlapping rays cannot hit twice',()=>{
  const {enemy,combat,state,advance,hero,events}=forceAttack('sun','wheel');
  const first=combat.hazards[0].yaw,initial=hero.health;
  assert.equal(combat.hazards.length,6);
  state.position.x=enemy.x;state.position.z=enemy.z;
  advance(1.45);
  assert.equal(events.filter(e=>e.type==='hurt').length,1);
  assert.equal(hero.health,initial-35*stats(hero).armor);
  assert.equal(combat.hazards.length,6);
  assert.ok(Math.abs(combat.hazards[0].yaw-first-Math.PI/6)<1e-6);
});

function arm(key){
  const f=fixture();
  rewardBoss(f.state,key);
  assert.ok(equipWeapon(f.state,BOSSES[key].weapon).ok);
  const dummies=f.combat.enemies.filter(e=>e.training);
  f.combat.enemies.splice(0,f.combat.enemies.length,...dummies);
  Object.assign(dummies[0],{x:0,z:-64});
  Object.assign(dummies[1],{x:4,z:-64});
  return {...f,dummies};
}
test('Briarhorn consumes a single arrow for a three-way piercing draw',()=>{
  const {combat,hero,dummies,advance}=arm('amber'),before=hero.arrows;
  assert.ok(combat.heavy().ok);
  assert.equal(hero.arrows,before-1);
  assert.equal(combat.projectiles.length,3);
  assert.ok(combat.projectiles.every(p=>p.pierce===2));
  advance(.1);
  assert.ok(dummies[0].bind>0);
  hero.arrows=0;
  assert.equal(combat.heavy().ok,false);
  assert.equal(hero.arrows,0);
});
test('Moonloom ricochets only to a nearby visible second foe',()=>{
  for(const blocked of [false,true]){
    const {combat,dummies,advance,world}=arm('bloom');
    if(blocked)world.colliders.push({x1:1.5,x2:2.5,z1:-69,z2:-62});
    combat.attack();advance(.7);
    assert.ok(dummies[0].slow>0);
    assert.equal(dummies[1].slow>0,!blocked);
    assert.equal(combat.projectiles.length,0);
  }
});
test('Sunsting poisons on contact and sends needles in every direction on a whirl',()=>{
  const {combat,dummies}=arm('sun');
  combat.heavy();
  assert.equal(combat.projectiles.length,10);
  assert.ok(dummies[0].poison>0);
  assert.ok(combat.projectiles.every(p=>p.poison>0));
  for(const axis of ['dx','dz'])for(const sign of [-1,1])assert.ok(combat.projectiles.some(p=>p[axis]*sign>.9));
});
test('hunts have independent finite articulated rigs and distinct weapon geometry',()=>{
  for(const key of hunts){
    const def=BOSSES[key],weapon=weaponModel(def.weapon);
    assert.equal(weapon.name,def.weapon);
    assert.ok(!new T.Box3().setFromObject(weapon).isEmpty());disposeModel(weapon);
    for(const kind of [def.kind,def.attacks.find(a=>a.summon).summon]){
      const a=enemyModel(kind),b=enemyModel(kind);
      assert.equal(a.name,kind);
      for(const g of [a,b])g.userData.poseWild(0,false,0);
      const initial=new T.Box3().setFromObject(b,true);
      a.userData.poseWild(1.6,true,.72);
      const posed=new T.Box3().setFromObject(a,true);
      assert.ok(!initial.equals(posed));
      assert.ok(new T.Box3().setFromObject(b,true).equals(initial));
      assert.ok([...posed.min.toArray(),...posed.max.toArray()].every(Number.isFinite));
      disposeModel(a);disposeModel(b);
    }
  }
});

test('a Briarhorn hit stops a pursuing creature until the binding expires',()=>{
  const {state,combat,advance}=fixture();
  rewardBoss(state,'amber');equipWeapon(state,'hornbow');
  const foe=combat.enemies.find(e=>e.kind==='hart'&&!e.boss);
  combat.enemies.splice(0,combat.enemies.length,foe);
  Object.assign(foe,{x:0,z:-69,homeX:0,homeZ:-69});
  advance(.1);
  assert.ok(foe.z>-69,'the hart begins in pursuit');
  combat.attack();advance(.2);
  assert.ok(foe.bind>0&&foe.health>0&&!foe.stagger);
  const stuck=foe.z;
  advance(.3);assert.equal(foe.z,stuck);
  advance(.4);assert.ok(foe.z>stuck,'the hart resumes pursuit');
});
