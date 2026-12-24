import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../web/vendor/three.module.js';
import {createCaravans,CARAVAN_STOPS} from '../web/realm/caravans.js';
import {TOWNS,ROADS,WAYSTONES,createWorld,blocksAt,moveWithCollision} from '../web/realm/world.js';
import {localMarket,routes} from '../web/realm/ledger.js';
import {rideMotion} from '../web/realm/journey.js';
import {BOSSES} from '../web/realm/bosses.js';
import {TRAINING} from '../web/realm/combat.js';

function fixture(){
  const doc=globalThis.document;
  try {
    globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},strokeRect(){},fillText(){}})})};
    const world=createWorld(new T.Scene(),{settings:{quality:'low'}});
    const scene=new T.Scene(), count=world.colliders.length;
    const markets=createCaravans(scene,world);
    return {scene,world,markets,added:world.colliders.slice(count)};
  } finally {globalThis.document=doc;}
}
const {scene,world,markets,added}=fixture();

test('each wagon has a walkable and correctly assigned guild stop at its hatch',()=>{
  assert.deepEqual(markets.stops,CARAVAN_STOPS);
  assert.deepEqual(markets.stops.map(s=>s.town),TOWNS.map(t=>t.id));
  for(const stop of markets.stops){
    const {x,z,town}=stop,t=localMarket(stop);
    assert.equal(t.id,town);
    assert.equal(world.roomAt(x,z),null);
    assert.equal(blocksAt(x,z,world.colliders,.58),false,town);
    assert.equal(blocksAt(x,z-2.35,added),true,town+' wagon is solid');
    assert.equal(blocksAt(x+4.69,z-2.35,added),true,town+' horse team is solid');
    assert.equal(blocksAt(t.x+9.6,t.z+13.2,added),true,town+' shop is solid');
    // Approach from the plaza, going around the hitch and past the standard.
    const p={x:t.x,z:t.z};
    for(const [tx,tz] of [[t.x,t.z+10],[x-3.32,t.z+10],[x-3.32,z],[x,z]]){
      moveWithCollision(p,tx-p.x,tz-p.z,world.colliders,.58);
      assert.ok(Math.hypot(p.x-tx,p.z-tz)<.01,town+' stop approachable');
    }
  }
});

test('wagon teams leave door steps, roads, waystones and trading routes clear',()=>{
  const free=(x,z,pad=.41)=>assert.ok(!blocksAt(x,z,added,pad),'blocked at '+x+','+z);
  for(const p of [TRAINING.focus,...TRAINING.targets,...world.npcs,...world.gatherables,...WAYSTONES,...world.houses.map(h=>h.entry)]){
    free(p.x,p.z);
  }
  for(const a of world.animals)free(a.group.position.x,a.group.position.z,.2);
  for(const n of world.npcs.filter(n=>n.patrol)){
    const {x,z,dx,dz}=n.patrol;
    for(let i=0;i<=50;i++)free(x+i*dx/50,z+i*dz/50);
  }
  for(const route of routes)for(const {x,z} of route.path)free(x,z,1);
  for(const road of ROADS){
    const p={x:road[0][0],z:road[0][1]};
    for(const [x,z] of road.slice(1)){
      moveWithCollision(p,x-p.x,z-p.z,added,.52);
      assert.ok(Math.hypot(p.x-x,p.z-z)<.01,'free to ride to '+x+','+z);
    }
  }
});

test('a mounted courier can gallop directly between all road seals in both directions',()=>{
  const controls={turn:0,drive:1,sprint:true};
  const arenas=Object.values(BOSSES);
  for(const route of routes){
    const p={x:route.path[0].x,z:route.path[0].z};
    for(const {x,z} of route.path.slice(1)){
      const length=Math.hypot(x-p.x,z-p.z);
      p.yaw=Math.atan2(p.x-x,p.z-z);
      // A full gallop at 30 Hz with an exact final step to the seal.
      const steps=Math.ceil(length*30/14.6);
      for(let i=0;i<steps;i++){
        rideMotion(length/steps/14.6,p,controls,'chestnut',world,1);
        for(const arena of arenas)assert.ok(Math.hypot(p.x-arena.x,p.z-arena.z)>arena.arena+1,
          route.id+' enters '+arena.name);
      }
      assert.ok(Math.hypot(p.x-x,p.z-z)<.01,route.id+' blocked on the way to '+x+','+z);
    }
  }
});

test('guild promotion decorates the same footprint and out-of-range crews are culled',()=>{
  const count=world.colliders.length;
  for(const s of markets.stops){
    const g=scene.getObjectByName('Caravan · '+s.town);
    const horses=g.children.filter(c=>c.name.startsWith('horse-'));
    assert.equal(horses.length,2);
    const neck=horses[0].userData.neck;
    markets.update(.05,1,s,1,{rank:0});
    const pitch=neck.rotation.x;
    for(const rank of [0,1,2,3,0]){
      markets.update(.05,rank+2,s,rank/3,{rank,posts:rank?[s.town]:[]});
      scene.updateMatrixWorld(true);
      assert.ok(g.visible);
      for(const other of scene.children){
        assert.equal(other.getObjectByName('Trading post').visible,other===g&&rank>0);
      }
      assert.equal(world.colliders.length,count);
      let draws=0;
      g.traverseVisible(o=>{
        assert.ok(o.matrixWorld.elements.every(Number.isFinite));
        if(o.isMesh)draws++;
      });
      assert.ok(draws<45,'render budget per active market');
      for(let i=1;i<=3;i++)assert.equal(g.getObjectByName('Guild rank '+i).visible,i<=rank);
    }
    assert.notEqual(neck.rotation.x,pitch);
    markets.update(.05,7,{x:s.x,z:s.z+80},1);
    assert.ok(g.visible&&!g.getObjectByName('Hitch').visible);
    assert.ok(horses.every(h=>!h.visible));
    g.traverse(o=>{
      if(o.isMesh)for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
    });
  }
  markets.update(.05,3,{x:280,z:280},1,{rank:3});
  assert.ok(scene.children.every(g=>!g.visible));
});
