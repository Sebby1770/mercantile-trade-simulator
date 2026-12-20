import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../web/vendor/three.module.js';
import {adventurerModel,enemyModel,disposeModel} from '../web/realm/models.js';
import {villagerModel,animateVillager} from '../web/realm/inhabitants.js';
import {ARCHETYPES,ENEMY_DEFS} from '../web/realm/rpg.js';
import {BOSSES} from '../web/realm/bosses.js';

function checkRig(g){
  let draws=0;
  g.updateMatrixWorld(true);
  g.traverse(o=>{
    assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name);
    if(!o.isMesh)return;
    draws++;
    const {attributes,index}=o.geometry;
    for(const a of Object.values(attributes))assert.ok(a.array.every(Number.isFinite),g.name);
    if(index)assert.ok(index.array.every(i=>i<attributes.position.count));
    if(o.material.vertexColors)assert.equal(attributes.color.count,attributes.position.count);
  });
  assert.ok(draws>0);
  return draws;
}

test('each hero grips its own starter weapon, which moves with the arm',()=>{
  for(const [id,hero] of Object.entries(ARCHETYPES)){
    const g=adventurerModel(id);
    const {weapon,arms,head,legs}=g.userData;
    assert.equal(weapon.name,hero.gear[0]);
    assert.equal(weapon.parent,arms[1]);
    assert.equal(legs.length,2);
    const p=weapon.getWorldPosition(new T.Vector3());
    arms[1].rotation.x=-1.3;head.rotation.y=.31;
    assert.ok(p.distanceTo(weapon.getWorldPosition(new T.Vector3()))>.5);
    checkRig(g);
    disposeModel(g);
  }
});

test('enemy joints remain animated and all geometry stays valid after batching',()=>{
  const bosses=Object.values(BOSSES).map(b=>b.kind);
  for(const kind of [...Object.keys(ENEMY_DEFS),...bosses]){
    const g=enemyModel(kind);
    const {arms=[],legs=[],wings=[],core}=g.userData;
    for(const joint of [...arms,...legs,...wings]){
      joint.rotation.x=.77;
      assert.ok(g.getObjectById(joint.id));
    }
    if(core)assert.ok(g.getObjectById(core.id));
    const draws=checkRig(g);
    assert.ok(draws<=(bosses.includes(kind)?40:24),kind+' draws '+draws);
    disposeModel(g);
  }
});

test('walkers, traders and sentries retain finite poses with their equipment',()=>{
  for(const [id,role] of [['wen','villager'],['toren','trapper'],['rowan','merchant'],['maelis','arcanist'],['eyra','captain'],['oden','guard'],['fen','farmer'],['gareth','smith']]){
    const g=villagerModel({id,role});
    for(const near of [true,false]){
      animateVillager(g,1.4,near,near?0:1);
      checkRig(g);
    }
  }
});
